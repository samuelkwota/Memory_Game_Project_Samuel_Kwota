# Memory Game — CSE 310 Module #4 Submission
Author: Samuel Kwota
Course: CSE 310 – Applied Programming
Module: #4 – JavaScript
Date: 04/11/2025

📌 Project Overview

This project is an interactive Memory Matching Game built using HTML, CSS, and JavaScript.
The user flips cards to reveal emojis and must find matching pairs.
The game tracks time, number of moves, and saves the user's best score using LocalStorage.

This project satisfies the Module 4 requirements:

DOM manipulation

ES6 array methods

Recursion

Event handling

Use of an external JavaScript library (Lodash + Animate.css)

Optional stretch: exception handling

🎮 How to Play

Click New Game or change the number of pairs.

Click cards to flip them over.

Try to match all pairs with the fewest moves and shortest time.

Your best score is saved even if you refresh the page.

🧱 Technologies Used
Frontend

HTML5

CSS3 (custom styles + Animate.css animations)

Vanilla JavaScript (ES6+)

External Libraries

Lodash → used for _.sampleSize() to randomly select emojis

Animate.css → used for card flipping and match animations

Browser Storage

localStorage → saves the best time for each difficulty level

🧩 Main JavaScript Concepts Demonstrated
✔ DOM Manipulation

All cards on the board are created dynamically using JavaScript in renderBoard().

✔ ES6 Array Methods

Used across the code, such as:

.map()

.forEach()

.filter()

.find()

✔ Recursion

Two recursive functions are used:

buildPairsRecursive() → duplicates emoji symbols into pairs

shuffleRecursive() → recursive Fisher–Yates shuffle

✔ Exception Handling

createDeck() validates input and throws errors for:

Negative numbers

Non-integers

Requesting more pairs than possible

✔ Event Handling

Click events for flipping cards

Select change events for difficulty

DOMContentLoaded event for auto-start
