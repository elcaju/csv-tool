# CSV Splitter Tool

A simple, client-side web application for processing CSV files. Split your CSV files into equal parts and remove unwanted columns with an intuitive interface.

## Features

### 1. CSV Splitting
- Split any CSV file into equal (or nearly equal) parts
- Configurable number of splits (default: 2)
- Header row is preserved in all split files
- Automatically handles odd numbers of rows

### 2. Column Removal
- Select and remove unwanted columns from your CSV
- Multi-select interface with checkboxes
- Maintains column order for remaining columns
- "Select All" / "Deselect All" buttons for convenience

### 3. Combined Operations
- Both features work independently or together
- Processing order: Column removal → CSV splitting
- Smart file naming based on operations performed

### 4. Output Options
- **Download files**: Direct download to your computer
- **Save to folder**: Save files to a selected folder (Chrome/Edge only, uses File System Access API)

## File Naming Convention

The tool automatically generates filenames based on the operations performed:

- **Split only**: `original_name_split_1.csv`, `original_name_split_2.csv`, etc.
- **Column removal only**: `original_name_formatted.csv`
- **Both operations**: `original_name_formatted_split_1.csv`, `original_name_formatted_split_2.csv`, etc.

## Usage

1. **Open the application**: Simply open `index.html` in your web browser
2. **Upload CSV**: Drag and drop your CSV file or click "Browse Files"
3. **Configure splitting** (optional): Set the number of splits (default: 2)
4. **Select columns to remove** (optional): Check the columns you want to remove
5. **Choose output method**: Select download and/or save to folder
6. **Process**: Click "Process CSV" button
7. **Download results**: Files will be downloaded or saved based on your selection

## Browser Compatibility

- **Modern browsers**: Chrome, Firefox, Safari, Edge
- **File System Access API**: Chrome/Edge only (for folder save feature)
- **Fallback**: If folder save is not supported, files will be downloaded instead

## Technical Details

- **Pure client-side**: All processing happens in your browser - no data is sent to any server
- **CSV parsing**: Handles quoted fields, commas within fields, and line breaks properly
- **Privacy**: Your data never leaves your computer

## File Structure

```
csv-splitter/
├── index.html      # Main HTML structure
├── styles.css      # Styling
├── script.js       # Core processing logic
└── README.md       # This file
```

## Limitations

- Maximum split count is limited by the number of data rows in your CSV
- File System Access API (folder save) is only available in Chrome and Edge browsers
- Large CSV files may take longer to process depending on your device

## Error Handling

The tool validates:
- File type (must be CSV)
- Minimum row count for splitting
- Split count (cannot exceed data rows)
- Empty files

All errors are displayed with user-friendly messages.

