// Global state
let csvData = null;
let csvHeaders = [];
let csvRows = [];
let originalFileName = '';

// DOM elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const removeFileBtn = document.getElementById('removeFile');
const splitCountInput = document.getElementById('splitCount');
const columnsList = document.getElementById('columnsList');
const selectAllBtn = document.getElementById('selectAllColumns');
const deselectAllBtn = document.getElementById('deselectAllColumns');
const columnCount = document.getElementById('columnCount');
const downloadOption = document.getElementById('downloadOption');
const saveFolderOption = document.getElementById('saveFolderOption');
const processBtn = document.getElementById('processBtn');
const resultsSection = document.getElementById('resultsSection');
const resultsContent = document.getElementById('resultsContent');

// Initialize event listeners
function init() {
    // File upload
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    removeFileBtn.addEventListener('click', resetFile);

    // Column selection
    selectAllBtn.addEventListener('click', () => selectAllColumns(true));
    deselectAllBtn.addEventListener('click', () => selectAllColumns(false));

    // Process button
    processBtn.addEventListener('click', processCSV);

    // Check File System Access API support
    if (!window.showDirectoryPicker) {
        saveFolderOption.disabled = true;
        saveFolderOption.parentElement.title = 'File System Access API not supported in this browser';
    }
}

// Drag and drop handlers
function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].name.endsWith('.csv')) {
        handleFile(files[0]);
    } else {
        showError('Please drop a CSV file');
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
}

// Handle file upload
function handleFile(file) {
    if (!file.name.endsWith('.csv')) {
        showError('Please select a CSV file');
        return;
    }

    originalFileName = file.name.replace(/\.csv$/i, '');
    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const text = e.target.result;
            parseCSV(text);
            displayFileInfo(file.name);
            enableControls();
        } catch (error) {
            showError('Error reading file: ' + error.message);
        }
    };

    reader.onerror = function() {
        showError('Error reading file');
    };

    reader.readAsText(file);
}

// Parse CSV with proper handling of quoted fields
function parseCSV(text) {
    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;
    let i = 0;

    while (i < text.length) {
        const char = text[i];
        const nextChar = text[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                // Escaped quote
                currentField += '"';
                i += 2;
            } else {
                // Toggle quote state
                inQuotes = !inQuotes;
                i++;
            }
        } else if (char === ',' && !inQuotes) {
            // End of field
            currentRow.push(currentField);
            currentField = '';
            i++;
        } else if ((char === '\n' || (char === '\r' && nextChar === '\n')) && !inQuotes) {
            // End of row
            currentRow.push(currentField);
            rows.push(currentRow);
            currentRow = [];
            currentField = '';
            if (char === '\r' && nextChar === '\n') {
                i += 2;
            } else {
                i++;
            }
        } else {
            currentField += char;
            i++;
        }
    }

    // Handle last field/row
    if (currentField || currentRow.length > 0) {
        currentRow.push(currentField);
        rows.push(currentRow);
    }

    // Remove empty rows
    const nonEmptyRows = rows.filter(row => row.some(field => field.trim() !== ''));

    if (nonEmptyRows.length === 0) {
        throw new Error('CSV file is empty');
    }

    csvHeaders = nonEmptyRows[0];
    csvRows = nonEmptyRows.slice(1);
    csvData = { headers: csvHeaders, rows: csvRows };

    displayColumns();
}

// Display file info
function displayFileInfo(name) {
    fileName.textContent = name;
    fileInfo.style.display = 'flex';
    uploadArea.style.display = 'none';
}

// Reset file
function resetFile() {
    csvData = null;
    csvHeaders = [];
    csvRows = [];
    originalFileName = '';
    fileInput.value = '';
    fileInfo.style.display = 'none';
    uploadArea.style.display = 'block';
    columnsList.innerHTML = '';
    columnCount.textContent = '';
    resultsSection.style.display = 'none';
    disableControls();
}

// Enable controls after file upload
function enableControls() {
    splitCountInput.disabled = false;
    selectAllBtn.disabled = false;
    deselectAllBtn.disabled = false;
    processBtn.disabled = false;
    
    // Set max split count
    const maxSplits = csvRows.length;
    splitCountInput.max = maxSplits;
    if (parseInt(splitCountInput.value) > maxSplits) {
        splitCountInput.value = maxSplits;
    }
}

// Disable controls
function disableControls() {
    splitCountInput.disabled = true;
    selectAllBtn.disabled = true;
    deselectAllBtn.disabled = true;
    processBtn.disabled = true;
}

// Display columns with checkboxes
function displayColumns() {
    columnsList.innerHTML = '';
    columnCount.textContent = `${csvHeaders.length} columns`;

    csvHeaders.forEach((header, index) => {
        const columnItem = document.createElement('div');
        columnItem.className = 'column-item';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `col-${index}`;
        checkbox.value = index;

        const label = document.createElement('label');
        label.htmlFor = `col-${index}`;
        label.textContent = header || `Column ${index + 1}`;

        columnItem.appendChild(checkbox);
        columnItem.appendChild(label);
        columnsList.appendChild(columnItem);
    });
}

// Select/deselect all columns
function selectAllColumns(select) {
    const checkboxes = columnsList.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = select;
    });
}

// Get selected columns to remove
function getColumnsToRemove() {
    const checkboxes = columnsList.querySelectorAll('input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => parseInt(cb.value));
}

// Remove columns from data
function removeColumns(data, columnsToRemove) {
    if (columnsToRemove.length === 0) {
        return data;
    }

    const newHeaders = data.headers.filter((_, index) => !columnsToRemove.includes(index));
    const newRows = data.rows.map(row => 
        row.filter((_, index) => !columnsToRemove.includes(index))
    );

    return { headers: newHeaders, rows: newRows };
}

// Split CSV into equal parts
function splitCSV(data, numSplits) {
    if (numSplits <= 1) {
        return [data];
    }

    const header = data.headers;
    const rows = data.rows;
    const rowsPerSplit = Math.ceil(rows.length / numSplits);
    const splits = [];

    for (let i = 0; i < numSplits; i++) {
        const start = i * rowsPerSplit;
        const end = Math.min(start + rowsPerSplit, rows.length);
        
        if (start < rows.length) {
            splits.push({
                headers: header,
                rows: rows.slice(start, end)
            });
        }
    }

    return splits;
}

// Convert data to CSV string
function dataToCSV(data) {
    const escapeField = (field) => {
        const str = String(field);
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const lines = [
        data.headers.map(escapeField).join(','),
        ...data.rows.map(row => row.map(escapeField).join(','))
    ];

    return lines.join('\n');
}

// Generate filename based on operations
function generateFilename(index, totalSplits, hasColumnRemoval) {
    let name = originalFileName;
    
    if (hasColumnRemoval) {
        name += '_formatted';
    }
    
    if (totalSplits > 1) {
        name += `_split_${index + 1}`;
    }
    
    return `${name}.csv`;
}

// Download file
function downloadFile(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Save to folder using File System Access API
async function saveToFolder(files) {
    try {
        const directoryHandle = await window.showDirectoryPicker();
        
        for (const file of files) {
            const fileHandle = await directoryHandle.getFileHandle(file.filename, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(file.content);
            await writable.close();
        }
        
        return true;
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error('Error saving to folder:', error);
        }
        return false;
    }
}

// Process CSV
async function processCSV() {
    if (!csvData) {
        showError('Please upload a CSV file first');
        return;
    }

    // Disable process button
    processBtn.disabled = true;
    processBtn.textContent = 'Processing...';
    resultsSection.style.display = 'none';
    resultsContent.innerHTML = '';

    try {
        // Get user preferences
        const numSplits = parseInt(splitCountInput.value) || 1;
        const columnsToRemove = getColumnsToRemove();
        const shouldDownload = downloadOption.checked;
        const shouldSaveToFolder = saveFolderOption.checked && window.showDirectoryPicker;

        // Validate split count
        if (numSplits < 2 && csvRows.length > 0) {
            throw new Error('Number of splits must be at least 2');
        }

        if (numSplits > csvRows.length) {
            throw new Error(`Number of splits (${numSplits}) cannot exceed number of data rows (${csvRows.length})`);
        }

        // Step 1: Remove columns if needed
        let processedData = csvData;
        const hasColumnRemoval = columnsToRemove.length > 0;
        
        if (hasColumnRemoval) {
            processedData = removeColumns(csvData, columnsToRemove);
        }

        // Step 2: Split if needed
        const shouldSplit = numSplits > 1;
        const splits = shouldSplit ? splitCSV(processedData, numSplits) : [processedData];

        // Step 3: Generate files
        const files = splits.map((split, index) => {
            const csvContent = dataToCSV(split);
            const filename = generateFilename(index, splits.length, hasColumnRemoval);
            return { filename, content: csvContent, rows: split.rows.length };
        });

        // Step 4: Download or save files
        if (shouldDownload) {
            files.forEach(file => {
                downloadFile(file.content, file.filename);
            });
        }

        if (shouldSaveToFolder) {
            const saved = await saveToFolder(files);
            if (!saved) {
                // Fallback to download if folder save fails
                files.forEach(file => {
                    downloadFile(file.content, file.filename);
                });
            }
        }

        // Display results
        displayResults(files, hasColumnRemoval, shouldSplit);

    } catch (error) {
        showError(error.message);
    } finally {
        processBtn.disabled = false;
        processBtn.textContent = 'Process CSV';
    }
}

// Display results
function displayResults(files, hasColumnRemoval, wasSplit) {
    resultsSection.style.display = 'block';
    
    let summary = `Successfully processed CSV file. `;
    if (hasColumnRemoval) {
        summary += `Removed ${getColumnsToRemove().length} column(s). `;
    }
    if (wasSplit) {
        summary += `Split into ${files.length} file(s).`;
    } else if (hasColumnRemoval) {
        summary += `Created formatted file.`;
    }

    const summaryDiv = document.createElement('div');
    summaryDiv.className = 'success-message';
    summaryDiv.textContent = summary;
    resultsContent.appendChild(summaryDiv);

    files.forEach((file, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';

        const resultInfo = document.createElement('div');
        resultInfo.className = 'result-info';
        resultInfo.innerHTML = `<strong>${file.filename}</strong> - ${file.rows} row(s)`;

        const resultActions = document.createElement('div');
        resultActions.className = 'result-actions';

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn btn-primary';
        downloadBtn.textContent = 'Download';
        downloadBtn.onclick = () => downloadFile(file.content, file.filename);

        resultActions.appendChild(downloadBtn);
        resultItem.appendChild(resultInfo);
        resultItem.appendChild(resultActions);
        resultsContent.appendChild(resultItem);
    });
}

// Show error message
function showError(message) {
    resultsSection.style.display = 'block';
    resultsContent.innerHTML = `<div class="error-message">${message}</div>`;
}

// Initialize on page load
init();

