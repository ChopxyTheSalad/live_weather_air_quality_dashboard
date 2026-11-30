"use strict";
const loadBtn = document.getElementById("load-btn");
const output = document.getElementById("output");
async function fetchUsers() {
    if (!output)
        return;
    output.innerHTML = "<li>Loading...</li>";
    try {
        const response = await fetch("https://jsonplaceholder.typicode.com/users");
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        const users = await response.json();
        output.innerHTML = users
            .map((user) => `<li><strong>${user.name}</strong> (${user.email})</li>`)
            .join("");
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Request failed";
        output.innerHTML = `<li>Error: ${message}</li>`;
    }
}
loadBtn?.addEventListener("click", fetchUsers);
