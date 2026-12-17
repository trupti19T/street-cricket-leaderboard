
// =====================================
// 1. GET HTML ELEMENTS
// =====================================

const pointsTableBody = document.getElementById("pointsTableBody");
const matchResultsContainer = document.getElementById("matchResultsContainer");

const welcomePopup = document.getElementById("welcomePopup");
const welcomeForm = document.getElementById("welcomeForm");

const nicknameInput = document.getElementById("nickname");
const favoriteTeamSelect = document.getElementById("favoriteTeam");

const nicknameStep = document.getElementById("nicknameStep");
const favoriteTeamStep = document.getElementById("favoriteTeamStep");

const continueButton = document.getElementById("continueButton");

const welcomeMessage = document.getElementById("welcomeMessage");
const favoriteTeamMessage = document.getElementById("favoriteTeamMessage");


// =====================================
// 2. LOAD JSON DATA
// =====================================

let tournamentData = null;
let favoriteTeamId = null;

async function loadTournamentData() {

    try {

        const response = await fetch("./matches.json");

        if (!response.ok) {
            throw new Error("Could not load matches.json");
        }

        tournamentData = await response.json();

        displayTeamOptions();
        calculateLeaderboard();
        displayMatchResults();
        handleWelcomePopup();

    } catch (error) {

        console.error("Error loading tournament data:", error);

        pointsTableBody.innerHTML = `
            <tr>
                <td colspan="8">Unable to load tournament data.</td>
            </tr>
        `;

        matchResultsContainer.textContent =
            "Please check matches.json and run the project using Live Server.";

    }

}


// =====================================
// 3. POPULATE FAVOURITE TEAM OPTIONS
// =====================================

function displayTeamOptions() {

    favoriteTeamSelect.innerHTML =
        '<option value="">Select a team</option>';

    tournamentData.teams.forEach(function(team) {

        const option = document.createElement("option");

        option.value = team.id;
        option.textContent = team.name;

        favoriteTeamSelect.appendChild(option);

    });

}


// =====================================
// 4. CALCULATE TEAM STATISTICS
// =====================================

function calculateLeaderboard() {

    const teamStats = {};

    // Create statistics for every team.

    tournamentData.teams.forEach(function(team) {

        teamStats[team.id] = {
            id: team.id,
            name: team.name,
            matchesPlayed: 0,
            won: 0,
            lost: 0,
            tied: 0,
            points: 0,
            runsScored: 0,
            runsConceded: 0,
            runDifference: 0
        };

    });


    // Process every match.

    tournamentData.matches.forEach(function(match) {

        const scoreA = match.scoreA;
        const scoreB = match.scoreB;

        const teamA = teamStats[match.teamA];
        const teamB = teamStats[match.teamB];

        // Ignore matches with missing scores or invalid teams.

        if (
            scoreA === "" ||
            scoreB === "" ||
            scoreA === null ||
            scoreB === null ||
            scoreA === undefined ||
            scoreB === undefined ||
            !Number.isFinite(scoreA) ||
            !Number.isFinite(scoreB) ||
            !teamA ||
            !teamB
        ) {
            return;
        }


        // Count completed matches.

        teamA.matchesPlayed++;
        teamB.matchesPlayed++;

        // Calculate runs.

        teamA.runsScored += scoreA;
        teamA.runsConceded += scoreB;

        teamB.runsScored += scoreB;
        teamB.runsConceded += scoreA;


        // Decide the match result.

        if (scoreA > scoreB) {

            teamA.won++;
            teamA.points += 2;

            teamB.lost++;

        } else if (scoreB > scoreA) {

            teamB.won++;
            teamB.points += 2;

            teamA.lost++;

        } else {

            teamA.tied++;
            teamB.tied++;

            teamA.points += 1;
            teamB.points += 1;

        }

    });


    // Calculate run difference.

    const teams = Object.values(teamStats);

    teams.forEach(function(team) {

        team.runDifference =
            team.runsScored - team.runsConceded;

    });


    // Sort the leaderboard.

    teams.sort(function(a, b) {

        // Teams with no completed matches go last.

        if (a.matchesPlayed === 0 && b.matchesPlayed > 0) {
            return 1;
        }

        if (b.matchesPlayed === 0 && a.matchesPlayed > 0) {
            return -1;
        }

        // First: points, highest to lowest.

        if (b.points !== a.points) {
            return b.points - a.points;
        }

        // Second: run difference, highest to lowest.

        if (b.runDifference !== a.runDifference) {
            return b.runDifference - a.runDifference;
        }

        // Third: alphabetical team name.

        return a.name.localeCompare(b.name);

    });


    // Display the final leaderboard.

    displayLeaderboard(teams);

}


// =====================================
// 5. DISPLAY LEADERBOARD
// =====================================

function displayLeaderboard(teams) {

    pointsTableBody.innerHTML = "";

    teams.forEach(function(team, index) {

        const row = document.createElement("tr");

        // Highlight the favourite team.

        if (team.id === favoriteTeamId) {
            row.classList.add("favorite-team");
        }


        // Teams without completed matches show No data.

        const noMatches = team.matchesPlayed === 0;

        const values = noMatches
      ? [
        team.name,
        "No data",
        "No data",
        "No data",
        "No data",
        "No data",
        "No data"
      ]
     : [
        team.name,
        team.matchesPlayed,
        team.won,
        team.lost,
        team.tied,
        team.points,
        team.runDifference
      ];

        const rankCell = document.createElement("td");
        rankCell.textContent = noMatches ? "-" : index + 1;

        row.appendChild(rankCell);


        values.forEach(function(value, cellIndex) {

            const cell = document.createElement("td");

            cell.textContent = value;

            if (noMatches) {
                cell.classList.add("no-data");
            }

            row.appendChild(cell);

        });


        pointsTableBody.appendChild(row);

    });

}


// =====================================
// 6. DISPLAY MATCH RESULTS
// =====================================

function displayMatchResults() {

    matchResultsContainer.innerHTML = "";

    tournamentData.matches.forEach(function(match) {

        const teamA = tournamentData.teams.find(function(team) {
            return team.id === match.teamA;
        });

        const teamB = tournamentData.teams.find(function(team) {
            return team.id === match.teamB;
        });


        if (!teamA || !teamB) {
            return;
        }


        const card = document.createElement("div");
        card.classList.add("match-card");

        const heading = document.createElement("h3");
        heading.textContent = "Match " + match.id;

        const scoreA = document.createElement("p");
        const scoreB = document.createElement("p");

        scoreA.classList.add("match-score");
        scoreB.classList.add("match-score");


        const hasValidScores =
            Number.isFinite(match.scoreA) &&
            Number.isFinite(match.scoreB);


        if (hasValidScores) {

            scoreA.textContent =
                teamA.name + ": " + match.scoreA + " runs";

            scoreB.textContent =
                teamB.name + ": " + match.scoreB + " runs";

        } else {

            scoreA.textContent =
                teamA.name + ": " +
                (match.scoreA === "" ? "No data" : match.scoreA);

            scoreB.textContent =
                teamB.name + ": " +
                (match.scoreB === "" ? "No data" : match.scoreB);

        }


        const status = document.createElement("span");
        status.classList.add("match-status");


        if (!hasValidScores) {

            status.textContent = "No data";
            status.style.background = "#777777";

        } else if (match.scoreA > match.scoreB) {

            status.textContent = teamA.name + " won";

        } else if (match.scoreB > match.scoreA) {

            status.textContent = teamB.name + " won";

        } else {

            status.textContent = "Match tied";

        }


        card.appendChild(heading);
        card.appendChild(scoreA);
        card.appendChild(scoreB);
        card.appendChild(status);

        matchResultsContainer.appendChild(card);

    });

}


// =====================================
// 7. WELCOME POPUP
// =====================================

function handleWelcomePopup() {

    const savedNickname = localStorage.getItem("nickname");
    const savedFavoriteTeam = localStorage.getItem("favoriteTeam");

    const lastVisit = sessionStorage.getItem("popupShown");

    const favoriteExists = tournamentData.teams.some(function(team) {
        return team.id === savedFavoriteTeam;
    });

    if (savedNickname && favoriteExists) {
        nicknameInput.value = savedNickname;
        favoriteTeamSelect.value = savedFavoriteTeam;
        favoriteTeamId = savedFavoriteTeam;

        showWelcomeMessage(savedNickname, savedFavoriteTeam);
        calculateLeaderboard();
    }

    if (!lastVisit) {
        nicknameStep.hidden = false;
        favoriteTeamStep.hidden = true;

        welcomePopup.showModal();

        sessionStorage.setItem("popupShown", "true");
    }
}



// =====================================
// 8. MOVE TO FAVOURITE TEAM STEP
// =====================================

continueButton.addEventListener("click", function() {

    const nickname = nicknameInput.value.trim();

    if (nickname === "") {

        nicknameInput.reportValidity();
        return;

    }

    nicknameStep.hidden = true;
    favoriteTeamStep.hidden = false;

    favoriteTeamSelect.focus();

});


// =====================================
// 9. SAVE USER DETAILS
// =====================================

welcomeForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const nickname = nicknameInput.value.trim();
    const selectedTeam = favoriteTeamSelect.value;

    if (!nickname || !selectedTeam) {
        return;
    }


    localStorage.setItem("nickname", nickname);
    localStorage.setItem("favoriteTeam", selectedTeam);

    favoriteTeamId = selectedTeam;

    showWelcomeMessage(nickname, selectedTeam);

    welcomePopup.close();

    calculateLeaderboard();

});


// =====================================
// 10. SHOW PERSONALIZED WELCOME
// =====================================

function showWelcomeMessage(nickname, teamId) {

    const selectedTeam = tournamentData.teams.find(function(team) {
        return team.id === teamId;
    });

    welcomeMessage.textContent =
        "Welcome to the tournament, " + nickname + "!";

    favoriteTeamMessage.textContent =
        "Your favourite team: " + selectedTeam.name;

}


// =====================================
// 11. START THE PROJECT
// =====================================

loadTournamentData();
