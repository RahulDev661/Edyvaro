
document.addEventListener("DOMContentLoaded", () => {

    console.log("JavaScript connected successfully!");

    const grid = document.getElementById("internship-grid");
    const template = document.getElementById("card-template");
    const searchInput = document.getElementById("search-input");

    // Check HTML elements
    if (!grid || !template || !searchInput) {
        console.error("HTML elements not found. Check your IDs!");
        return;
    }

    // Internship data
let allInternships = [];

    // Render cards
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

            // Skills
            const skillsContainer = clone.querySelector(".skills-container");

            item.skills.forEach((skill) => {

                const span = document.createElement("span");

                span.className = "skill-tag";
                span.textContent = skill;

                skillsContainer.appendChild(span);

            });

            // Apply button
            const applyBtn = clone.querySelector(".apply-btn");

            applyBtn.addEventListener("click", () => {

                applyBtn.textContent = "Applied ✓";
                applyBtn.classList.add("applied");
                applyBtn.disabled = true;

            });

            grid.appendChild(clone);

        });

        console.log("Cards rendered successfully:", data.length);
    }

    // Search
    searchInput.addEventListener("input", (e) => {

        const query = e.target.value.toLowerCase().trim();

        const filtered = allInternships.filter((item) => {

            const searchableText = [
                item.title,
                item.domain,
                item.location,
                item.mode,
                ...item.skills
            ].join(" ").toLowerCase();

            return searchableText.includes(query);

        });

        renderCards(filtered);

    });

    async function loadData() {
    grid.innerHTML = "<p>Loading internships...</p>";

    try {
        const response = await fetch("https://edyvaro.onrender.com/internships?limit=50");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const result = await response.json();
        allInternships = result.data;
        searchInput.dispatchEvent(new Event("input")); // shows cards, respecting the search box
    } catch (error) {
        console.error(error);
        grid.innerHTML = "<p>Could not load internships. <button id='retry-btn'>Try again</button></p>";
        document.getElementById("retry-btn").addEventListener("click", loadData);
    }
}

loadData();

});
