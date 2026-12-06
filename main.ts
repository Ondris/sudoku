const form = document.querySelector<HTMLFormElement>('#sudoku-form');
const clearButton = document.querySelector<HTMLButtonElement>('#clear-button');
const message = document.querySelector<HTMLParagraphElement>("#message");

function getBoardFromForm(formElement: HTMLFormElement): number[][] {
    const inputs = Array.from(formElement.querySelectorAll<HTMLInputElement>('table input'));

    const board: number[][] = [];

    for (let row = 0; row < 9; row++) {
        const currentRow: number[] = [];

        for (let col = 0; col < 9; col++) {
            const input = inputs[row * 9 + col];
            const rawValue = input?.value.trim() ?? '';
            const num = Number(rawValue);

            if (rawValue !== '' && num >= 1 && num <= 9) {
                currentRow.push(num);
            } else {
                currentRow.push(0);
            }
        }

        board.push(currentRow);
    }

    return board;
}


function isValidPlacement(board: number[][], row: number, col: number, num: number): boolean {
    for (let i = 0; i < 9; i++) {
        if (board[row][i] === num || board[i][col] === num) {
            return false;
        }
    }

    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;

    for (let r = startRow; r < startRow + 3; r++) {
        for (let c = startCol; c < startCol + 3; c++) {
            if (board[r][c] === num) {
                return false;
            }
        }
    }

    return true;
}


function isInitialBoardValid(board: number[][]): boolean {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const val = board[row][col];
            if (val !== 0) {
                board[row][col] = 0;
                const valid = isValidPlacement(board, row, col, val);
                board[row][col] = val;
                if (!valid) return false;
            }
        }
    }
  
    return true;
}


function solveSudoku(board: number[][]): boolean {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                for (let num = 1; num <= 9; num++) {
                    if (isValidPlacement(board, row, col, num)) {
                        board[row][col] = num;

                        if (solveSudoku(board)) {
                            return true;
                        }

                        board[row][col] = 0;
                    }
                }
                return false;
            }
        }
    }

    return true;
}


function writeBoardToForm(formElement: HTMLFormElement, solvedBoard: number[][]): void {
    const inputs = Array.from(formElement.querySelectorAll<HTMLInputElement>('table input'));

    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const input = inputs[row * 9 + col];
            if (!input) continue;

            const wasEmpty = input.value.trim() === '';
            input.value = String(solvedBoard[row][col]);

            if (wasEmpty) {
                input.classList.add('solved');
            } else {
                input.classList.remove('solved');
            }
        }
    }
}


function handleFormSubmit(e: SubmitEvent) {
    e.preventDefault();

    const targetForm = e.currentTarget as HTMLFormElement;
    const sudokuBoard = getBoardFromForm(targetForm);
    
    if (!isInitialBoardValid(sudokuBoard)) {
        if (message) {
            message.textContent = 'The Sudoku entry contains duplicates and cannot be solved.';
        }
        return;
    }

    const solved = solveSudoku(sudokuBoard);

    if (solved) {
        writeBoardToForm(targetForm, sudokuBoard);
    } else {
        if (message) {
            message.textContent = 'There is no solution for this assignment.';
        }
    }
}

form?.addEventListener('submit', handleFormSubmit);


function clearBoard(formElement: HTMLFormElement): void {
    const inputs = formElement.querySelectorAll<HTMLInputElement>('table input');

    inputs.forEach((input) => {
        input.value = '';
        input.classList.remove('solved', 'invalid');
    });
}


clearButton?.addEventListener('click', () => {
    if (form) {
        clearBoard(form);
    }
});


function highlightConflicts(formElement: HTMLFormElement): void {
    const inputs = Array.from(formElement.querySelectorAll<HTMLInputElement>('table input'));
    const board = getBoardFromForm(formElement);

    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const input = inputs[row * 9 + col];
            if (!input) continue;

            const val = board[row][col];

            if (val === 0) {
                input.classList.remove('invalid');
                continue;
            }

            board[row][col] = 0;
            const hasConflict = !isValidPlacement(board, row, col, val);
            board[row][col] = val;

            input.classList.toggle('invalid', hasConflict);
        }
    }
}


form?.addEventListener('input', (e) => {
  const target = e.target as HTMLInputElement;
  if (target.tagName === 'INPUT' && form) {
    target.classList.remove('solved');
    highlightConflicts(form);
  }
});