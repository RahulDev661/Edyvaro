document.addEventListener("DOMContentLoaded", () => {
    const API = ["localhost", "127.0.0.1"].includes(location.hostname)
        ? "http://localhost:3000"
        : "https://edyvaro.onrender.com";

    const grid = document.getElementById("internship-grid");
    const template = document.getElementById("card-template");
    const searchInput = document.getElementById("search-input");
    const dialog = document.getElementById("apply-dialog");
    const form = document.getElementById("apply-form");
    const message = document.getElementById("apply-message");

    let allInternships = [];
    let selectedId;

    function renderCards(data) {
        grid.innerHTML = "";

        if (data.length === 0) {
            grid.innerHTML = "<p class='empty-message'>No internships found!</p>";
            return;
        }

        data.forEach((item) => {
            const clone = template.content.cloneNode(true);

            clone.querySelector(".role").textContent = item.title;
            clone.querySelector(".location").textContent = item.location;
            clone.querySelector(".domain").textContent = item.domain;
            clone.querySelector(".mode").textContent = item.mode;
            clone.querySelector(".openings").textContent =
                `${item.openings} ${item.openings === 1 ? "seat" : "seats"}`;

            const skillsContainer = clone.querySelector(".skills-container");
            item.skills.forEach((skill) => {
                const span = document.createElement("span");
                span.className = "skill-tag";
                span.textContent = skill;
                skillsContainer.appendChild(span);
            });

            clone.querySelector(".apply-btn")
                .addEventListener("click", () => openForm(item));

            grid.appendChild(clone);
        });
    }

    function showMatches() {
        const query = searchInput.value.toLowerCase().trim();
        renderCards(allInternships.filter((item) =>
            [item.title, item.domain, item.location, item.mode, ...item.skills]
                .join(" ").toLowerCase().includes(query)));
    }

    async function loadData() {
        grid.innerHTML = "<p>Loading internships...</p>";
        try {
            const response = await fetch(`${API}/internships?limit=50`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            allInternships = (await response.json()).data;
            showMatches();
        } catch (error) {
            console.error(error);
            grid.innerHTML = "<p role='alert'>Could not load internships. <button id='retry-btn'>Try again</button></p>";
            document.getElementById("retry-btn").addEventListener("click", loadData);
        }
    }

    function openForm(item) {
        selectedId = item.id;
        document.getElementById("apply-title").textContent = `Apply: ${item.title}`;
        form.reset();
        message.textContent = "";
        dialog.showModal();
    }

    searchInput.addEventListener("input", showMatches);
    document.getElementById("apply-close").addEventListener("click", () => dialog.close());

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const button = form.querySelector("[type=submit]");
        const body = { ...Object.fromEntries(new FormData(form)), internshipId: selectedId };
        button.disabled = true;
        message.textContent = "Sending...";
        try {
            const response = await fetch(`${API}/applications`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            form.reset();
            message.textContent = "Application sent!";
        } catch (error) {
            message.textContent = error instanceof TypeError
                ? "Could not reach the server. Try again."
                : error.message;
        } finally {
            button.disabled = false;
        }
    });

    loadData();
});