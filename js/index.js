"use strict";
(function () {
    const modalBtn = document.getElementById("modalBtn");
    const modalForm = document.getElementById("modalForm");
    const modalBody = document.getElementById("modalBody");
    const closeForm = document.querySelector(".fa-close");
    const cancelBtn = document.getElementById("cancelBtn");
    const taskName = document.getElementById("taskName");
    const priorityLevel = document.getElementById("priorityLevel");
    const dueDate = document.getElementById("dueDate");
    const taskDesc = document.getElementById("taskDesc");
    const lettersCount = document.getElementById("lettersCount");
    const newTask = document.getElementById("newTask");
    const editTask = document.getElementById("editTask");
    const addBtn = document.getElementById("addBtn");
    const saveBtn = document.getElementById("saveBtn");
    const toDoList = document.getElementById("toDoList");
    const inProgress = document.getElementById("inProgress");
    const complete = document.getElementById("complete");
    const todoCount = document.getElementById("todoCount");
    const inprogressCount = document.getElementById("inprogressCount");
    const completeCount = document.getElementById("completeCount");
    const taskMessage = document.getElementById("taskMessage");
    let messageTimeout;
    function showMessage(message) {
        taskMessage.textContent = message;
        taskMessage.classList.remove("translate-y-full", "opacity-0");
        taskMessage.classList.add("-translate-y-3", "opacity-100");
        clearTimeout(messageTimeout);
        messageTimeout = setTimeout(function () {
            taskMessage.classList.remove("-translate-y-3", "opacity-100");
            taskMessage.classList.add("translate-y-full", "opacity-0");
        }, 3000);
    }
    taskDesc.addEventListener("input", function () {
        lettersCount.textContent = `${taskDesc.value.length}/500`;
    });
    modalForm.addEventListener("submit", function (e) {
        e.preventDefault();
    });
    modalBtn.addEventListener("click", function () {
        addBtn.classList.remove("hidden");
        saveBtn.classList.add("hidden");
        displayTaskForm();
        taskName.focus();
    });
    function displayTaskForm() {
        modalForm.classList.replace("hidden", "flex");
    }
    closeForm.addEventListener("click", function () {
        closeTaskForm();
    });
    modalForm.addEventListener("click", function () {
        closeTaskForm();
    });
    cancelBtn.addEventListener("click", function () {
        closeTaskForm();
    });
    modalForm.firstElementChild?.addEventListener("click", function (e) {
        e.stopPropagation();
    });
    function closeTaskForm() {
        modalForm.classList.replace("flex", "hidden");
    }
    modalBody.addEventListener("keydown", function (e) {
        if (e.key !== "Enter")
            return;
        e.preventDefault();
        if (!validateForm())
            return;
        if (saveBtn.classList.contains("hidden")) {
            addTask();
        }
        else {
            updateTask(currentArray);
        }
        clrForm();
        closeTaskForm();
    });
    addBtn.addEventListener("click", function () {
        if (validateForm()) {
            addTask();
            clrForm();
            closeTaskForm();
        }
    });
    let nextTaskId = Number(localStorage.getItem("nextTaskId")) || 1;
    let taskList = [];
    let inProgressList = [];
    let completeList = [];
    let toDoTasks = "";
    let indexAfterUpdate;
    const storedTasks = localStorage.getItem("taskList");
    if (storedTasks !== null) {
        taskList = JSON.parse(storedTasks);
    }
    else {
        taskList = [];
    }
    const storedInProgress = localStorage.getItem("inProgressList");
    if (storedInProgress !== null) {
        inProgressList = JSON.parse(storedInProgress);
    }
    else {
        inProgressList = [];
    }
    const storedComplete = localStorage.getItem("completeList");
    if (storedComplete !== null) {
        completeList = JSON.parse(storedComplete);
    }
    else {
        completeList = [];
    }
    displayTask();
    displayInProgress();
    displayComplete();
    function getTaskCount(arr) {
        return arr.length === 1 ? `${arr.length} task` : `${arr.length} tasks`;
    }
    function getAddedTime(timestamp) {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) {
            return `Just Now`;
        }
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) {
            return `${minutes}m ago`;
        }
        const hours = Math.floor(minutes / 60);
        if (hours < 24) {
            return `${hours}h ago`;
        }
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    }
    function addPriorityBadge(priority) {
        if (priority === "Low") {
            return `<span class="bg-blue-50 text-blue-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide">
            <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            <p>Low</p>
        </span>`;
        }
        if (priority === "Medium") {
            return `<span class="bg-amber-50 text-amber-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            <p>Medium</p>
        </span>`;
        }
        if (priority === "High") {
            return `<span class="bg-red-50 text-red-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide">
            <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            <p>High Priority</p>
        </span>`;
        }
        return "";
    }
    function getDueBadge(taskDate) {
        if (!taskDate)
            return "";
        const taskDueDate = new Date(taskDate);
        const today = new Date();
        taskDueDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        const twoDaysLater = new Date(today);
        twoDaysLater.setDate(twoDaysLater.getDate() + 2);
        if (taskDueDate <= today) {
            return `
        <span class="bg-red-50 text-red-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <p>Overdue</p>
        </span>`;
        }
        if (taskDueDate <= twoDaysLater) {
            return `
        <span class="bg-amber-50 text-amber-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            <p>Due Soon</p>
        </span>`;
        }
        return "";
    }
    function validateForm() {
        let isValid = true;
        taskName.nextElementSibling?.classList.add("hidden");
        taskName.classList.remove("border-red-300", "focus:outline-red-600");
        taskName.classList.add("border-slate-300", "focus:outline-indigo-600");
        dueDate.nextElementSibling?.classList.add("hidden");
        dueDate.classList.remove("border-red-300", "focus:outline-red-600");
        dueDate.classList.add("border-slate-300", "focus:outline-indigo-600");
        const validateName = /^(?=.*\S).{3,}$/;
        if (!validateName.test(taskName.value)) {
            taskName.nextElementSibling?.classList.remove("hidden");
            taskName.classList.remove("border-slate-300", "focus:outline-indigo-600");
            taskName.classList.add("border-red-300", "focus:outline-red-600");
            isValid = false;
        }
        if (dueDate.value) {
            const selectedDate = new Date(dueDate.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (selectedDate < today) {
                dueDate.nextElementSibling?.classList.remove("hidden");
                dueDate.classList.remove("border-slate-300", "focus:outline-indigo-600");
                dueDate.classList.add("border-red-300", "focus:outline-red-600");
                isValid = false;
            }
        }
        return isValid;
    }
    taskName.addEventListener("input", function () {
        const validateName = /^(?=.*\S).{3,}$/;
        if (validateName.test(taskName.value)) {
            taskName.nextElementSibling?.classList.add("hidden");
        }
        else {
            taskName.nextElementSibling?.classList.remove("hidden");
        }
    });
    dueDate.addEventListener("input", function () {
        if (!dueDate.value) {
            dueDate.nextElementSibling?.classList.add("hidden");
            return;
        }
        const selectedDate = new Date(dueDate.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
            dueDate.nextElementSibling?.classList.remove("hidden");
        }
        else {
            dueDate.nextElementSibling?.classList.add("hidden");
        }
    });
    function addTask() {
        let task = {
            id: nextTaskId++,
            name: taskName.value,
            priority: priorityLevel.value,
            date: dueDate.value,
            desc: taskDesc.value,
            added: Date.now(),
        };
        localStorage.setItem("nextTaskId", String(nextTaskId));
        taskList.push(task);
        localStorage.setItem("taskList", JSON.stringify(taskList));
        displayTask();
        showMessage("Task added successfully!");
    }
    function clrForm() {
        taskName.value = "";
        priorityLevel.value = "Medium";
        dueDate.value = "";
        taskDesc.value = "";
    }
    function displayTask() {
        toDoTasks = "";
        for (let i = 0; i < taskList.length; i++) {
            const toDoData = taskList[i];
            const priorityBadge = addPriorityBadge(toDoData.priority);
            const dueBadge = getDueBadge(toDoData.date);
            toDoTasks += `<div class="group bg-white w-full p-4 rounded-xl shadow-sm ${dueBadge.includes('Overdue') ? 'shadow-red-200' : ''} border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all duration-200">
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-slate-300"></span>
                            <span class="text-[10px] font-medium text-slate-400 uppercase tracking-wider">#${String(toDoData.id).padStart(3, "0")}</span>
                        </div>
                        <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button class="edit-btn text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors" data-index ="${i}">
                                <i class="fa-solid fa-pen text-xs pointer-events-none"></i>
                            </button>
                            <button class="delete-btn text-slate-400 hover:text-red-500 hover:bg-red-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors" data-index ="${i}">
                                <i class="fa-solid fa-trash-can text-xs pointer-events-none"></i>
                            </button>
                        </div>
                    </div>
                    <h4 class="font-semibold text-slate-800 mb-2">${toDoData.name}</h4>
                    <p class="text-slate-500 text-sm mb-4 leading-relaxed line-clamp-2">${toDoData.desc ? toDoData.desc : ""}</p>
                    <div class="flex flex-wrap items-center gap-2 mb-4">
                    ${priorityBadge}
                    ${dueBadge}
                    </div>
                    <div class="flex items-center ${toDoData.date ? "gap-3" : "gap-0"} text-xs text-slate-400 pb-3 mb-3 border-b border-slate-100">
                        <div class="flex items-center gap-1.5 ${dueBadge.includes("Due Soon") ? "text-orange-500" : dueBadge.includes("Overdue") ? "text-red-500" : "text-slate-400"}">
                        ${toDoData.date ? '<i class="fa-solid fa-calendar"></i>' : ""}
                            <p>${toDoData.date
                ? new Date(toDoData.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                })
                : ""}</p>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <i class="fa-regular fa-clock"></i>
                            <p>${getAddedTime(toDoData.added)}</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <button class="start-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-amber-100 text-amber-700 hover:bg-amber-200" data-index="${i}">
                            <i class="fa-solid fa-play pointer-events-none"></i>
                            <span class="pointer-events-none">Start</span>
                        </button>
                        <button class="complete-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-emerald-100 text-emerald-700 hover:bg-emerald-200" data-index="${i}">
                            <i class="fa-solid fa-check pointer-events-none"></i>
                            <span class="pointer-events-none">Complete</span>
                        </button>
                    </div>
                </div>`;
        }
        todoCount.textContent = getTaskCount(taskList);
        if (toDoTasks.length == 0) {
            toDoList.innerHTML = `<div class="flex flex-col p-16 justify-center items-center gap-2">
                        <i class="fa-solid fa-folder-open text-4xl text-slate-300"></i>
                        <h4 class="text-sm text-slate-400">No tasks yet</h4>
                        <p class="text-xs text-slate-400">Click + to add one</p>
                    </div>`;
        }
        else {
            toDoList.innerHTML = toDoTasks;
        }
    }
    toDoList.addEventListener("click", function (e) {
        const target = e.target;
        const deleteBtn = target.closest(".delete-btn");
        if (deleteBtn) {
            const index = Number(deleteBtn.dataset.index);
            deleteTask(index, taskList);
            return;
        }
        const editBtn = target.closest(".edit-btn");
        if (editBtn) {
            const index = Number(editBtn.dataset.index);
            setTaskFormForUpdate(index, taskList);
            taskName.focus();
            return;
        }
        const startBtn = target.closest(".start-btn");
        if (startBtn) {
            const index = Number(startBtn.dataset.index);
            moveToInProgress(index, taskList);
            return;
        }
        const completeBtn = target.closest(".complete-btn");
        if (completeBtn) {
            const index = Number(completeBtn.dataset.index);
            moveToComplete(index, taskList);
            return;
        }
    });
    inProgress.addEventListener("click", function (e) {
        const target = e.target;
        const deleteBtn = target.closest(".delete-btn");
        if (deleteBtn) {
            const index = Number(deleteBtn.dataset.index);
            deleteTask(index, inProgressList);
            return;
        }
        const editBtn = target.closest(".edit-btn");
        if (editBtn) {
            const index = Number(editBtn.dataset.index);
            setTaskFormForUpdate(index, inProgressList);
            taskName.focus();
            return;
        }
        const toDoBtn = target.closest(".todo-btn");
        if (toDoBtn) {
            const index = Number(toDoBtn.dataset.index);
            moveToToDo(index, inProgressList);
            return;
        }
        const completeBtn = target.closest(".complete-btn");
        if (completeBtn) {
            const index = Number(completeBtn.dataset.index);
            moveToComplete(index, inProgressList);
            return;
        }
    });
    complete.addEventListener("click", function (e) {
        const target = e.target;
        const deleteBtn = target.closest(".delete-btn");
        if (deleteBtn) {
            const index = Number(deleteBtn.dataset.index);
            deleteTask(index, completeList);
            return;
        }
        const editBtn = target.closest(".edit-btn");
        if (editBtn) {
            const index = Number(editBtn.dataset.index);
            setTaskFormForUpdate(index, completeList);
            taskName.focus();
            return;
        }
        const toDoBtn = target.closest(".todo-btn");
        if (toDoBtn) {
            const index = Number(toDoBtn.dataset.index);
            moveToToDo(index, completeList);
            return;
        }
        const startBtn = target.closest(".start-btn");
        if (startBtn) {
            const index = Number(startBtn.dataset.index);
            moveToInProgress(index, completeList);
            return;
        }
    });
    function deleteTask(index, array) {
        array.splice(index, 1);
        localStorage.setItem("taskList", JSON.stringify(taskList));
        localStorage.setItem("inProgressList", JSON.stringify(inProgressList));
        localStorage.setItem("completeList", JSON.stringify(completeList));
        displayTask();
        displayInProgress();
        displayComplete();
    }
    let currentArray;
    function setTaskFormForUpdate(index, array) {
        indexAfterUpdate = index;
        currentArray = array;
        taskName.value = array[index].name;
        priorityLevel.value = array[index].priority;
        dueDate.value = array[index].date;
        taskDesc.value = array[index].desc;
        modalForm.classList.replace("hidden", "flex");
        newTask.classList.add("hidden");
        editTask.classList.remove("hidden");
        addBtn.classList.add("hidden");
        saveBtn.classList.remove("hidden");
    }
    saveBtn.addEventListener("click", function () {
        updateTask(currentArray);
        closeTaskForm();
    });
    function updateTask(array) {
        array[indexAfterUpdate].name = taskName.value;
        array[indexAfterUpdate].priority = priorityLevel.value;
        array[indexAfterUpdate].date = dueDate.value;
        array[indexAfterUpdate].desc = taskDesc.value;
        localStorage.setItem("taskList", JSON.stringify(taskList));
        localStorage.setItem("inProgressList", JSON.stringify(inProgressList));
        displayTask();
        displayInProgress();
        displayComplete();
        clrForm();
        showMessage("Task updated successfully!");
        modalForm.classList.replace("flex", "hidden");
        newTask.classList.remove("hidden");
        editTask.classList.add("hidden");
        addBtn.classList.remove("hidden");
        saveBtn.classList.add("hidden");
    }
    function moveToInProgress(index, array) {
        const task = array[index];
        inProgressList.push(task);
        array.splice(index, 1);
        inProgressList.sort((a, b) => a.id - b.id);
        localStorage.setItem("taskList", JSON.stringify(taskList));
        localStorage.setItem("inProgressList", JSON.stringify(inProgressList));
        localStorage.setItem("completeList", JSON.stringify(completeList));
        displayTask();
        displayInProgress();
        displayComplete();
    }
    function displayInProgress() {
        let inProgressData = "";
        for (let i = 0; i < inProgressList.length; i++) {
            const inProgressTask = inProgressList[i];
            const priorityBadge = addPriorityBadge(inProgressTask.priority);
            const dueBadge = getDueBadge(inProgressTask.date);
            inProgressData += `<div class="group bg-white w-full p-4 rounded-xl shadow-sm ${dueBadge.includes('Overdue') ? 'shadow-red-200' : ''} border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all duration-200">
                    <div class="flex items-center justify-between mb-3">
                        <div class="flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-amber-300"></span>
                            <span class="text-[10px] font-medium text-slate-400 uppercase tracking-wider">#${String(inProgressTask.id).padStart(3, "0")}</span>
                        </div>
                        <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button class="edit-btn text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors" data-index ="${i}">
                                <i class="fa-solid fa-pen text-xs pointer-events-none"></i>
                            </button>
                            <button class="delete-btn text-slate-400 hover:text-red-500 hover:bg-red-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors" data-index ="${i}">
                                <i class="fa-solid fa-trash-can text-xs pointer-events-none"></i>
                            </button>
                        </div>
                    </div>
                    <h4 class="font-semibold text-slate-800 mb-2">${inProgressTask.name}</h4>
                    <p class="text-slate-500 text-sm mb-4 leading-relaxed line-clamp-2">${inProgressTask.desc ? inProgressTask.desc : ""}</p>
                    <div class="flex flex-wrap items-center gap-2 mb-4">
                    ${priorityBadge}
                    ${dueBadge}
                    </div>
                    <div class="flex items-center ${inProgressTask.date ? "gap-3" : "gap-0"} text-xs text-slate-400 pb-3 mb-3 border-b border-slate-100">
                        <div class="flex items-center gap-1.5 ${dueBadge.includes("Due Soon") ? "text-orange-500" : dueBadge.includes("Overdue") ? "text-red-500" : "text-slate-400"}">
                        ${inProgressTask.date ? '<i class="fa-solid fa-calendar"></i>' : ""}
                            <p>${inProgressTask.date
                ? new Date(inProgressTask.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                })
                : ""}</p>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <i class="fa-regular fa-clock"></i>
                            <p>${getAddedTime(inProgressTask.added)}</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <button data-index="${i}" class="todo-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-700">
                            <i class="fa-solid fa-arrow-rotate-left pointer-events-none"></i>
                            <span class="pointer-events-none">To Do</span>
                        </button>
                        <button data-index="${i}" class="complete-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
                            <i class="fa-solid fa-check pointer-events-none"></i>
                            <span class="pointer-events-none">Complete</span>
                        </button>
                    </div>
                </div>`;
        }
        inprogressCount.textContent = getTaskCount(inProgressList);
        if (inProgressData.length == 0) {
            inProgress.innerHTML = `<div class="flex flex-col p-16 justify-center items-center gap-2">
                        <i class="fa-solid fa-folder-open text-4xl text-slate-300"></i>
                        <h4 class="text-sm text-slate-400">No tasks yet</h4>
                        <p class="text-xs text-slate-400">Click + to add one</p>
                    </div>`;
        }
        else {
            inProgress.innerHTML = inProgressData;
        }
    }
    function moveToComplete(index, array) {
        const task = array[index];
        completeList.push(task);
        array.splice(index, 1);
        completeList.sort((a, b) => a.id - b.id);
        localStorage.setItem("taskList", JSON.stringify(taskList));
        localStorage.setItem("inProgressList", JSON.stringify(inProgressList));
        localStorage.setItem("completeList", JSON.stringify(completeList));
        displayTask();
        displayInProgress();
        displayComplete();
    }
    function displayComplete() {
        let completeData = "";
        for (let i = 0; i < completeList.length; i++) {
            const completeTask = completeList[i];
            const priorityBadge = addPriorityBadge(completeTask.priority);
            completeData += `<div class="group bg-white w-full p-4 rounded-xl shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all duration-200">
                    <div class=" flex items-center justify-between mb-3">
                        <div class="flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-emerald-300"></span>
                            <span class="text-[10px] font-medium text-slate-400 uppercase tracking-wider">#${String(completeTask.id).padStart(3, "0")}</span>
                        </div>
                        <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button class="edit-btn text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors" data-index ="${i}">
                                <i class="fa-solid fa-pen text-xs pointer-events-none"></i>
                            </button>
                            <button class="delete-btn text-slate-400 hover:text-red-500 hover:bg-red-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors" data-index ="${i}">
                                <i class="fa-solid fa-trash-can text-xs pointer-events-none"></i>
                            </button>
                        </div>
                    </div>
                    <h4 class="font-semibold line-through text-slate-800 mb-2">${completeTask.name}</h4>
                    <p class="text-slate-500 text-sm mb-4 leading-relaxed line-clamp-2">${completeTask.desc ? completeTask.desc : ""}</p>
                    <div class="flex flex-wrap items-center gap-2 mb-4">
                    ${priorityBadge}
                    <span class="bg-emerald-50 text-emerald-600 text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide">
                    <i class="fa-solid fa-check"></i>
                    <p>Done</p>
                    </span>
                    </div>
                    <div class="flex items-center ${completeTask.date ? "gap-3" : "gap-0"} text-xs text-slate-400 pb-3 mb-3 border-b border-slate-100">
                        <div class="flex items-center gap-1.5 ">
                        ${completeTask.date ? '<i class="fa-solid fa-calendar"></i>' : ""}
                            <p>${completeTask.date
                ? new Date(completeTask.date).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "short",
                })
                : ""}</p>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <i class="fa-regular fa-clock"></i>
                            <p>${getAddedTime(completeTask.added)}</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-2">
                        <button data-index="${i}" class="todo-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-700">
                            <i class="fa-solid fa-arrow-rotate-left pointer-events-none"></i>
                            <span class="pointer-events-none">To Do</span>
                        </button>
                        <button class="start-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-amber-100 text-amber-700 hover:bg-amber-200" data-index="${i}">
                            <i class="fa-solid fa-play pointer-events-none"></i>
                            <span class="pointer-events-none">Start</span>
                        </button>
                    </div>
                </div>`;
        }
        completeCount.textContent = getTaskCount(completeList);
        if (completeData.length == 0) {
            complete.innerHTML = `<div class="flex flex-col p-16 justify-center items-center gap-2">
                        <i class="fa-solid fa-folder-open text-4xl text-slate-300"></i>
                        <h4 class="text-sm text-slate-400">No tasks yet</h4>
                        <p class="text-xs text-slate-400">Click + to add one</p>
                    </div>`;
        }
        else {
            complete.innerHTML = completeData;
        }
    }
    function moveToToDo(index, array) {
        const task = array[index];
        taskList.push(task);
        array.splice(index, 1);
        taskList.sort((a, b) => a.id - b.id);
        localStorage.setItem("taskList", JSON.stringify(taskList));
        localStorage.setItem("inProgressList", JSON.stringify(inProgressList));
        localStorage.setItem("completeList", JSON.stringify(completeList));
        displayTask();
        displayInProgress();
        displayComplete();
    }
})();
