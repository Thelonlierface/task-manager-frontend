let tableBody = document.querySelector('.taskList');
let loginButton = document.querySelector(".submit");
let newTaskButton = document.querySelector(".createNewTaskButton");
let taskNumber = 1;
const API_URL = 'https://task-manager-api-production-a934.up.railway.app/';

loginButton.addEventListener("click", async () => {
    const username = document.querySelector(".user").value;
    const password = document.querySelector(".pass").value;
    try {
        const res = await fetch(`${API_URL}login`, {
            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        const token = await res.json();
        localStorage.setItem('token', token);
        document.querySelector(".login").style.display = "none";
        document.querySelector(".tasks").style.display = "block";
        getAllTask();
    }
    catch (error) {
        console.log(error);
    }
});

async function getAllTask() {
    let token = localStorage.getItem('token');
    taskNumber = 1;
    const res = await fetch(`${API_URL}tasks`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });
    const tasks = await res.json();

    for (let i = 0; i < tasks.length; i++) {
        let task = tasks[i];
        const newRow = tableBody.insertRow(-1);

        const taskNoCell = newRow.insertCell(0);
        taskNoCell.textContent = taskNumber;
        taskNumber++;

        const taskTitleCell = newRow.insertCell(1);
        taskTitleCell.textContent = task.title;

        const taskDescCell = newRow.insertCell(2);
        taskDescCell.textContent = task.description;

        const statusCell = newRow.insertCell(3);
        statusCell.textContent = task.status;

        const editCell = newRow.insertCell(4);
        const delCell = newRow.insertCell(5);
        const editBtn = document.createElement('button');
        editBtn.textContent = 'edit';
        editBtn.addEventListener('click', () => {
            taskTitleCell.innerHTML = "";
            const titleInput = document.createElement('input');
            titleInput.type = "text";
            titleInput.required = true;
            titleInput.value = task.title;
            taskTitleCell.appendChild(titleInput);

            taskDescCell.innerHTML = "";
            const descInput = document.createElement('input');
            descInput.className = 'descBox';
            descInput.type = "text";
            descInput.required = true;
            descInput.value = task.description;
            taskDescCell.appendChild(descInput);

            statusCell.innerHTML = "";
            const select = document.createElement('select');
            const option1 = document.createElement('option');
            option1.value = 'pending';
            option1.textContent = 'pending';
            select.appendChild(option1);
            const option2 = document.createElement('option');
            option2.value = 'done';
            option2.textContent = 'done';
            select.appendChild(option2);
            statusCell.appendChild(select);

            editCell.innerHTML = "";
            const saveBtn = document.createElement('button');
            saveBtn.textContent = 'save';
            saveBtn.addEventListener('click', async () => {
                if (titleInput.value != task.title || descInput.value != task.description || select.value != task.status) {
                    editTask(task.task_id, titleInput.value, descInput.value, select.value);
                }
                else {
                    tableBody.innerHTML = "";
                    getAllTask();
                }
            });
            editCell.appendChild(saveBtn);

            delCell.innerHTML = "";
            const cancelBtn = document.createElement('button');
            cancelBtn.textContent = 'cancel';
            cancelBtn.addEventListener('click', () => {
                tableBody.innerHTML = "";
                getAllTask();
            });
            delCell.appendChild(cancelBtn);
        });
        editCell.appendChild(editBtn);

        const delBtn = document.createElement('button');
        delBtn.textContent = 'del';
        delBtn.addEventListener('click', () => {
            deleteTask(task.task_id);
        });
        delCell.appendChild(delBtn);
    }
}

async function createTask() {
    newTaskButton.disabled = true;
    const newRow = tableBody.insertRow(-1);

    const taskNoCell = newRow.insertCell(0);
    taskNoCell.textContent = taskNumber;
    taskNumber++;

    const taskTitleCell = newRow.insertCell(1);
    const titleInput = document.createElement('input');
    titleInput.type = "text";
    titleInput.required = true;
    taskTitleCell.appendChild(titleInput);

    const taskDescCell = newRow.insertCell(2);
    const descriptionInput = document.createElement('input');
    descriptionInput.type = "text";
    descriptionInput.required = true;
    taskDescCell.appendChild(descriptionInput);

    const statusCell = newRow.insertCell(3);
    const editCell = newRow.insertCell(4);
    const delCell = newRow.insertCell(5);
    //confirm button in delCell
    const createConfirmButton = document.createElement('button');
    createConfirmButton.textContent = 'create';
    createConfirmButton.addEventListener('click', async () => {
        let token = localStorage.getItem('token');
        try {
            const res = await fetch(`${API_URL}tasks`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: titleInput.value,
                    description: descriptionInput.value ? descriptionInput.value : "",
                })
            });
            if (res.ok) {
                tableBody.innerHTML = "";
                getAllTask();
            }
            newTaskButton.disabled = false;
        } catch (error) {
            console.log(error);
        }


    });
    delCell.appendChild(createConfirmButton);
}

async function deleteTask(taskId) {
    let token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });
    if (res.status == 403) {
        alert("You do not have permission to delete tasks");
    }
    else if (res.ok) {
        tableBody.innerHTML = "";
        getAllTask();
    }
    else {
        console.log(res);
    }
}

async function editTask(task_id, title, description, status) {
    let token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}tasks/${task_id}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: title,
            description: description,
            status: status
        })
    });
    if (res.ok) {
        tableBody.innerHTML = "";
        getAllTask();
    }
    else {
        console.log(res);
    }
}

newTaskButton.addEventListener('click', createTask);
