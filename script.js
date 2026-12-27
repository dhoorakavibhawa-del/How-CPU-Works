
// CPU COMPONENT EXPLORER

const components = {
    control: {
        title: "Control Unit",
        tag: "CONTROL",
        description: "The Control Unit coordinates CPU operations. It fetches and decodes instructions, then sends control signals to other components."
    },
    alu: {
        title: "Arithmetic Logic Unit",
        tag: "CALCULATIONS",
        description: "The ALU performs arithmetic operations such as addition and subtraction, as well as logical comparisons such as AND, OR and NOT."
    },
    registers: {
        title: "Registers",
        tag: "FAST STORAGE",
        description: "Registers are tiny, very fast storage locations inside the CPU. They temporarily hold instructions, addresses and data needed during processing."
    }
};

const partButtons = document.querySelectorAll(".cpu-part");

partButtons.forEach(button => {
    button.addEventListener("click", () => {
        const part = components[button.dataset.part];

        partButtons.forEach(item => item.classList.remove("selected"));
        button.classList.add("selected");

        document.getElementById("part-title").textContent = part.title;
        document.getElementById("part-description").textContent = part.description;
        document.getElementById("part-tag").textContent = part.tag;
    });
});


// EDUCATIONAL CPU SIMULATOR

const program = [
    { instruction: "LOAD 5", operation: "LOAD", value: 5 },
    { instruction: "ADD 3", operation: "ADD", value: 3 },
    { instruction: "SUB 2", operation: "SUB", value: 2 },
    { instruction: "STORE", operation: "STORE" }
];

let pc = 0;
let accumulator = 0;
let currentInstruction = null;
let phaseIndex = 0;
let halted = false;
let running = false;

const phases = [
    {
        name: "FETCH",
        description: "The CPU fetches the next instruction from program memory."
    },
    {
        name: "DECODE",
        description: "The Control Unit decodes the instruction and identifies the operation."
    },
    {
        name: "EXECUTE",
        description: "The CPU executes the instruction using its internal components."
    }
];

const pcDisplay = document.getElementById("pc");
const irDisplay = document.getElementById("ir");
const accDisplay = document.getElementById("acc");
const phaseDisplay = document.getElementById("phase");
const explanation = document.getElementById("explanation");
const programList = document.getElementById("program-list");

const nextButton = document.getElementById("next-btn");
const runButton = document.getElementById("run-btn");
const resetButton = document.getElementById("reset-btn");

function renderProgram() {
    programList.innerHTML = "";

    program.forEach((item, index) => {
        const row = document.createElement("div");

        row.className = "instruction";

        if (index === pc && !halted) {
            row.classList.add("current");
        }

        if (index < pc) {
            row.classList.add("done");
        }

        const address = document.createElement("span");
        address.textContent = index.toString().padStart(2, "0");

        const instruction = document.createElement("span");
        instruction.textContent = item.instruction;

        row.append(address, instruction);
        programList.appendChild(row);
    });
}

function updateDisplay() {
    pcDisplay.textContent = pc.toString().padStart(2, "0");
    accDisplay.textContent = accumulator.toString().padStart(2, "0");

    irDisplay.textContent = currentInstruction
        ? currentInstruction.instruction
        : "---";

    renderProgram();
}

function executeInstruction(instruction) {
    switch (instruction.operation) {
        case "LOAD":
            accumulator = instruction.value;
            return `The value ${instruction.value} is loaded into the accumulator.`;

        case "ADD":
            accumulator += instruction.value;
            return `The ALU adds ${instruction.value}. The accumulator now contains ${accumulator}.`;

        case "SUB":
            accumulator -= instruction.value;
            return `The ALU subtracts ${instruction.value}. The accumulator now contains ${accumulator}.`;

        case "STORE":
            return `The value ${accumulator} is stored in the simulated memory.`;

        default:
            return "Unknown instruction.";
    }
}

function nextStep() {
    if (halted) return;

    const phase = phases[phaseIndex];

    phaseDisplay.textContent = phase.name;

    if (phaseIndex === 0) {
        if (pc >= program.length) {
            halted = true;
            phaseDisplay.textContent = "HALTED";
            explanation.textContent = "All instructions have been completed.";
            nextButton.disabled = true;
            runButton.disabled = true;
            return;
        }

        currentInstruction = program[pc];
        explanation.textContent = `FETCH: Retrieved "${currentInstruction.instruction}" from program memory.`;
        phaseDisplay.textContent = "FETCH";
    }

    else if (phaseIndex === 1) {
        explanation.textContent = `DECODE: The Control Unit identifies the ${currentInstruction.operation} operation.`;
        phaseDisplay.textContent = "DECODE";
    }

    else if (phaseIndex === 2) {
        const result = executeInstruction(currentInstruction);

        explanation.textContent = `EXECUTE: ${result}`;
        phaseDisplay.textContent = "EXECUTE";

        pc++;
    }

    phaseIndex = (phaseIndex + 1) % 3;

    if (pc >= program.length && phaseIndex === 0) {
        halted = true;
    }

    updateDisplay();

    if (halted) {
        nextButton.disabled = true;
        runButton.disabled = true;
        explanation.textContent += " Program completed!";
    }
}

function resetSimulator() {
    pc = 0;
    accumulator = 0;
    currentInstruction = null;
    phaseIndex = 0;
    halted = false;
    running = false;

    nextButton.disabled = false;
    runButton.disabled = false;

    phaseDisplay.textContent = "READY";
    explanation.textContent = "Press Next Step to begin executing the program.";

    updateDisplay();
}


function runProgram() {
    if (running || halted) return;

    running = true;
    nextButton.disabled = true;
    runButton.disabled = true;

    function runNextStep() {
        nextStep();

        if (!halted) {
            setTimeout(runNextStep, 850);
        } else {
            running = false;
        }
    }

    runNextStep();
}


nextButton.addEventListener("click", nextStep);
runButton.addEventListener("click", runProgram);
resetButton.addEventListener("click", resetSimulator);

resetSimulator();
