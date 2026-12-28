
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
    const allInternships = [
        {
            id: "INT-101",
            title: "Frontend Intern",
            domain: "Full Stack Development",
            mode: "Remote",
            location: "India",
            skills: ["HTML", "CSS", "JavaScript"],
            openings: 3
        },
        {
            id: "INT-102",
            title: "API Engineering Intern",
            domain: "Full Stack Development",
            mode: "Hybrid",
            location: "Pune",
            skills: ["Node.js", "SQL", "Testing"],
            openings: 2
        },
        {
            id: "INT-103",
            title: "UI/UX Intern",
            domain: "UI/UX",
            mode: "Remote",
            location: "India",
            skills: ["Figma", "Research", "Accessibility"],
            openings: 1
        },
        {
            id: "INT-104",
            title: "Data Analyst Intern",
            domain: "Data Analytics",
            mode: "On-site",
            location: "Bengaluru",
            skills: ["Excel", "SQL", "Data Visualisation"],
            openings: 2
        },
        {
            id: "INT-105",
            title: "Security Operations Intern",
            domain: "Cyber Security",
            mode: "Remote",
            location: "India",
            skills: ["Linux", "Logs", "Networking"],
            openings: 1
        }
    ];

    console.log("Internship data loaded:", allInternships);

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

    // Initial rendering
    renderCards(allInternships);

});
