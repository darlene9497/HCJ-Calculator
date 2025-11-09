const dropdown = document.getElementById("dropdown")
const arrowDown = document.getElementById("arrow-down")
const arrowUp = document.getElementById("arrow-up")

const keys = document.getElementById("keys")
const displayInput = document.getElementById("input-display")
const displayOutput = document.getElementById("output-display")

const historyBtn = document.querySelector('.main-container__header--right img[src*="history"]');
const themeToggle = document.querySelector('.theme-toggle');
const darkIcon = document.getElementById('dark-icon');
const lightIcon = document.getElementById('light-icon');

let currentMode = 'standard'
let historyItems = JSON.parse(localStorage.getItem('calc_history') || '[]')

// dropdown content visibility
arrowDown.addEventListener("click", () => {
    arrowDown.style.display = "none" // hide the arrow down
    arrowUp.style.display = "inline" // show arrow up
    dropdown.classList.add("show") // show the content inside dropdown
})

// dropdown content invisibility
arrowUp.addEventListener("click", () => {
    arrowDown.style.display = "inline" // show the arrow down
    arrowUp.style.display = "none" // hide arrow up
    dropdown.classList.remove("show") // remove the content inside dropdown
})


// calculations
let input = ""
// iterate buttons inside the keys container
for (let key of keys.querySelectorAll("button")) {
    const value = key.dataset.key

    key.addEventListener("click", () => {
        if (value === "clear") {
            input = ""
            displayInput.innerHTML = ""
            displayOutput.innerHTML = ""
        } else if (value === "backspace") {
            input = input.slice(0, -1)
            displayInput.innerHTML = cleanInput(input);
        } else if (value === "=") {
            try {
                console.log("Input before calculation:", input);
                let result = eval(input, currentMode);
                displayOutput.innerHTML = cleanOutput(result);
                saveToHistory(input, result);  // save to history when calculation succeeds
            } catch (e) {
                console.error("Calculation error:", e);
                displayOutput.innerHTML = "Error"
            }
        } else if (value === "negate") {
            // toggle sign of the current input expression
            if (!input) return
            // if already wrapped as negative, remove wrapping; else wrap
            if (input.startsWith("(-") && input.endsWith(")")) {
                input = input.slice(2, -1)
            } else {
                input = `(-${input})`
            }
            displayInput.innerHTML = cleanInput(input)
        } else {
            // validate input before adding
            if (!validateInput(value)) return
            
            input += value
            displayInput.innerHTML = cleanInput(input)
        }
    })
}

// function to clean the input
function cleanInput (input) {
    let inputArray = input.split("")
    let inputArrayLength = inputArray.length

    for (let i = 0; i < inputArrayLength; i++) {
        if (inputArray[i] == "/") {
            inputArray[i] = ` <span class="operator">/</span> `
        } else if (inputArray[i] == "*") {
            inputArray[i] = ` <span class="operator">x</span> `
        } else if (inputArray[i] == "+") {
            inputArray[i] = ` <span class="operator">+</span> `
        } else if (inputArray[i] == "-") {
            inputArray[i] = ` <span class="operator">-</span> `
        } else if (inputArray[i] == "%") {
            inputArray[i] = ` <span class="operator">%</span> `
        }
    }
    return inputArray.join("")
}

// function to clean output
function cleanOutput (output) {
    let outputString = output.toString()
    let decimal = outputString.split(".") [1]
    outputString = outputString.split(".") [0]

    let outputArray = outputString.split("")

    if(outputArray.length > 3) {
        for (let i = outputArray.length - 3; i > 0; i -= 3) {
            outputArray.splice(i, 0, ",")
        }
    }

    if (decimal) {
        outputArray.push(".")
        outputArray.push(decimal)
    }

    return outputArray.join("")
}

// function to validate input
function validateInput (value) {
    let operators = ["/", "*", "+", "-", "%"]
    // prevent operators at the beginning
    if (operators.includes(value) && input.length === 0) {
        return false
    }
    // prevent two operators in a row
    let lastChar = input.slice(-1)
    if (operators.includes(value) && operators.includes(lastChar)) {
        return false
    }

    // handle percent calculations
    if (value === '%') {
        if (!isNaN(parseFloat(input))) {
            input = String(parseFloat(input) / 100)
            return false
        }
    }
    return true
}


// history handling
function saveToHistory(input, result) {
    historyItems.unshift({ input, result, mode: currentMode, timestamp: new Date().toISOString() })
    historyItems = historyItems.slice(0, 10) // keep the last 10 items
    localStorage.setItem('calc_history', JSON.stringify(historyItems))
}

historyBtn.addEventListener('click', () => {
    const historyPanel = document.createElement('div');
    historyPanel.className = 'history-panel';
    historyPanel.innerHTML = `
        <h3>History</h3>
        ${historyItems.length ? historyItems.map(item => `
            <div class="history-item">
                <div>${item.input} = ${item.result}</div>
                <small>${item.mode}</small>
            </div>
        `).join('') : '<p>No history yet</p>'}
        <button class="clear-history">Clear History</button>
    `;
    
    // remove existing panel if any
    const existingPanel = document.querySelector('.history-panel');
    if (existingPanel) {
        existingPanel.remove();
    } else {
        document.querySelector('.main-container').appendChild(historyPanel);
        
        // clear history functionality
        const clearBtn = historyPanel.querySelector('.clear-history');
        clearBtn.addEventListener('click', () => {
            historyItems = [];
            localStorage.setItem('calc_history', '[]');
            historyPanel.remove();
        });
    }
});

// theme toggle functionality
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
});

// load saved theme on page load
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
});
