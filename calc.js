const dropdown = document.getElementById("dropdown")
const arrowDown = document.getElementById("arrow-down")
const arrowUp = document.getElementById("arrow-up")

const keys = document.getElementById("keys")
const displayInput = document.getElementById("input-display")
const displayOutput = document.getElementById("output-display")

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
                let result = eval(input)
                displayOutput.innerHTML = cleanOutput(result)
            } catch (e) {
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
    return true
}
