import { Course } from '../types/lms';

const ASSETS = {
  heroImage: '/src/assets/images/hero_manatech_learning_1795695080980.jpg',
  excelThumb: '/src/assets/images/course_excel_analytics_1795695081835.jpg',
};

function makePdf(id: string, title: string, fileName: string, content: string) {
  return {
    id,
    title,
    fileType: 'PDF' as const,
    fileName: fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`,
    content,
  };
}

export const OFFICE_COURSES: Course[] = [
  // =========================================================================
  // MICROSOFT EXCEL — BEGINNER (6 MODULES)
  // =========================================================================
  {
    id: 'excel-beginners',
    title: 'Microsoft Excel for Beginners',
    category: 'Microsoft Excel',
    level: 'beginner',
    description:
      'Start from zero and build practical spreadsheet fluency. Progress from the Excel interface, formatting, and essential formulas to tables, charts, and a graded Student Performance Sheet project.',
    durationHours: 14,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.excelThumb,
    objectives: [
      'Navigate workbooks, worksheets, rows, columns, and cell ranges confidently',
      'Format text, numbers, currencies, borders, and clean tabular layouts',
      'Write accurate formulas using +, -, *, /, SUM, AVERAGE, MIN, and MAX',
      'Sort, filter, validate data, and build clear column, bar, and pie charts',
    ],
    topics: ['Excel Fundamentals', 'Data Entry', 'Formatting', 'Formulas and Functions', 'Tables', 'Charts', 'Excel Projects'],
    published: true,
    modules: [
      {
        id: 'ex-m1',
        title: 'Module 1: Introduction to Excel & Workspace Navigation',
        levelStage: 'Beginner',
        moduleSummary: 'Understand the Excel Ribbon, Name Box, Formula Bar, workbooks, and cell ranges.',
        lessons: [
          {
            id: 'ex-m1-l1',
            title: 'What is Microsoft Excel? & Understanding the Interface',
            durationMinutes: 18,
            type: 'video',
            videoTitle: 'Excel Ribbon, Name Box & Formula Bar Tour',
            videoDescription: 'A guided walkthrough of tabs, command groups, active cell addresses, and workbook views.',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Microsoft Excel is a spreadsheet application used globally for organizing data, performing calculations, and creating visual reports.\n\nKey Areas of the Interface:\n1. Ribbon & Tabs: Home, Insert, Page Layout, Formulas, and Data hold your command groups.\n2. Name Box: Displays the active cell address (for example, B4) and lets you jump directly to named ranges.\n3. Formula Bar: Shows and lets you edit the underlying value or formula inside a selected cell.\n4. Worksheet Grid: Letters identify columns (A, B, C...) and numbers identify rows (1, 2, 3...).',
            resources: [
              makePdf(
                'res-ex-1',
                'Excel Interface & Keyboard Shortcuts Study Note (PDF)',
                'ManaLearn_Excel_M1_Interface_Notes.pdf',
                'Module 1 Study Notes: Excel Interface & Navigation\n\nCore Components:\n- Quick Access Toolbar: One-click Save, Undo, Redo.\n- Ribbon Tabs: Home (formatting), Insert (tables & charts), Formulas (function library), Data (sort & filter).\n- Name Box vs Formula Bar: Name Box displays the coordinate (e.g., D12); Formula Bar reveals whether a cell holds raw data or a live formula.\n\nEssential Keyboard Shortcuts:\n- Ctrl + S: Save workbook\n- Ctrl + Z / Y: Undo / Redo\n- F2: Edit the active cell inline\n- Ctrl + Arrow Key: Jump to the edge of a populated table\n- Ctrl + Home: Return to cell A1 immediately'
              ),
            ],
            practice: {
              prompt: 'In an Excel grid, what is the exact cell address at Column D and Row 12?',
              expectedHint: 'Combine the column letter first, followed immediately by the row number.',
              checkType: 'text',
              expectedSubstring: 'D12',
            },
          },
          {
            id: 'ex-m1-l2',
            title: 'Workbooks, Worksheets, Rows, Columns & Cell Ranges',
            durationMinutes: 20,
            type: 'text',
            videoTitle: 'Managing Sheets & Selecting Cell Ranges Cleanly',
            videoDurationMinutes: 11,
            videoStatus: 'coming-soon',
            content:
              'An Excel file is called a Workbook (.xlsx), and inside a workbook you can store multiple Worksheets (tabs along the bottom).\n\nEvery intersection of a vertical column and horizontal row is a Cell. A continuous selection of cells is called a Range, written with a colon—for example, A1:C10 means all cells from A1 down to C10.\n\nBest Practice:\n• Give every worksheet tab a clear descriptive name (such as Sales_Q1 instead of Sheet1).\n• Keep one clean header row at the top with no merged cells inside data tables.',
            resources: [
              makePdf(
                'res-ex-1b',
                'Workbooks, Sheets & Range Notation Notes (PDF)',
                'ManaLearn_Excel_M1_Ranges_Notes.pdf',
                'Range Notation Reference:\n- Single Cell: B5\n- Column Range: B2:B25\n- Rectangular Block: A1:D15\n- Multiple Non-Adjacent Cells: A1:A10, C1:C10\n\nWorkbook Hygiene Rules:\n1. Use clear sheet names without spaces where possible (e.g., Q1_Revenue).\n2. Never leave completely blank rows inside a dataset, or Sort/Filter may miss rows below the gap.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ex-m2',
        title: 'Module 2: Data Entry, Formatting & Number Types',
        levelStage: 'Beginner',
        moduleSummary: 'Enter clean data, format currencies and percentages, and style legible tables.',
        lessons: [
          {
            id: 'ex-m2-l1',
            title: 'Entering Data, Font Formatting & Number Formats',
            durationMinutes: 22,
            type: 'interactive',
            videoTitle: 'Number Formatting: Currency, Percentage & Dates',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Clean data entry prevents formula errors later.\n\n• Text aligns left by default; numbers and dates align right.\n• Never type currency symbols manually inside calculations—enter raw numbers like 1250 and apply the Currency or Accounting number format.\n• Use Percentage (%), Comma separators, and consistent decimal places for financial and academic tables.\n• Apply subtle fill shading on header rows and thin grid borders rather than heavy dark boxes.',
            resources: [
              makePdf(
                'res-ex-2-pdf',
                'Data Entry & Number Formatting Study Guide (PDF)',
                'ManaLearn_Excel_M2_Formatting_Notes.pdf',
                'Module 2 Study Notes: Data Entry & Number Formats\n\nWhy Number Formats Matter:\nTyping "$1,200" manually can sometimes store text if your locale differs. Enter 1200 and use Home > Number Format > Currency.\n\nKey Formats:\n- General: Raw unformatted entry\n- Currency / Accounting: Financial totals\n- Percentage: Stores 0.85 and displays 85%\n- Short Date: Standardises dates so sorting chronologically works accurately'
              ),
              {
                id: 'res-ex-2',
                title: 'Student Budget Practice Dataset (CSV)',
                fileType: 'CSV',
                fileName: 'student_budget_dataset.csv',
                content: 'Item,Category,Budget,Actual\nTextbooks,Education,180,165\nSoftware License,Tools,45,45\nInternet Plan,Utilities,60,62\nLab Materials,Education,95,88\n',
              },
            ],
          },
          {
            id: 'ex-m2-l2',
            title: 'Borders, Colours, Alignment & Format Painter',
            durationMinutes: 16,
            type: 'text',
            videoTitle: 'Designing Scannable Spreadsheet Tables',
            videoDurationMinutes: 10,
            videoStatus: 'coming-soon',
            content:
              'Good spreadsheet design prioritizes scannability:\n1. Bold your header row and increase row height slightly for breathing room.\n2. Right-align numeric columns so decimal points line up vertically.\n3. Use Format Painter (double-click to lock it) to copy clean formatting across tables in seconds.\n4. Use Wrap Text for long column titles instead of widening every column.',
          },
        ],
      },
      {
        id: 'ex-m3',
        title: 'Module 3: Arithmetic Formulas & Core Functions',
        levelStage: 'Beginner',
        moduleSummary: 'Write dynamic formulas using cell references, SUM, AVERAGE, MIN, and MAX.',
        lessons: [
          {
            id: 'ex-m3-l1',
            title: 'Arithmetic Formulas (+, -, *, /) & Cell References',
            durationMinutes: 25,
            type: 'interactive',
            videoTitle: 'Building Dynamic Formulas with Cell References',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Every Excel formula begins with an equals sign (=).\n\nInstead of typing =50+30, reference the cells: =B2+C2. That way, if B2 changes, Excel recalculates your total automatically.\n\nCore Operators & Order of Operations (PEMDAS):\n• Addition: =B2+C2\n• Subtraction: =B2-C2\n• Multiplication: =B2*C2\n• Division: =B2/C2\n• Parentheses control priority: =(D2-E2)/D2',
            codeExample: {
              language: 'excel',
              code: '=B2*C2        // Quantity * Unit Price\n=(D2-E2)/D2   // Percentage Margin',
            },
            resources: [
              makePdf(
                'res-ex-3-pdf',
                'Excel Arithmetic & Cell Referencing Notes (PDF)',
                'ManaLearn_Excel_M3_Formulas_Notes.pdf',
                'Module 3 Study Notes: Formulas & Relative References\n\nRule 1: Always start formulas with =.\nRule 2: Relative vs Absolute References:\n- Relative (B2): Shifts automatically when copied down rows.\n- Absolute ($B$2): Locks row and column using dollar signs (press F4). Ideal for fixed tax rates or pass-mark thresholds.'
              ),
            ],
            practice: {
              prompt: 'Write an Excel formula that multiplies cell B4 by cell C4.',
              expectedHint: 'Start with = and use the asterisk (*) operator.',
              checkType: 'formula',
              expectedSubstring: '=B4*C4',
            },
          },
          {
            id: 'ex-m3-l2',
            title: 'SUM, AVERAGE, MIN, MAX & COUNT Functions',
            durationMinutes: 24,
            type: 'video',
            videoTitle: 'Mastering Essential Aggregation Functions',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Built-in functions save time across large ranges:\n\n• =SUM(B2:B10) — Adds every numeric value from B2 through B10.\n• =AVERAGE(B2:B10) — Calculates the arithmetic mean.\n• =MIN(B2:B10) — Finds the lowest value in the range.\n• =MAX(B2:B10) — Finds the highest value in the range.\n• =COUNT(B2:B10) — Counts cells containing numbers.\n\nTip: Highlight a range and press Alt + = (Windows) or Cmd + Shift + T (Mac) to insert AutoSum instantly.',
            codeExample: {
              language: 'excel',
              code: '=SUM(C2:C7)\n=AVERAGE(C2:C7)\n=MIN(C2:C7)\n=MAX(C2:C7)',
            },
            practice: {
              prompt: 'Write an Excel formula to calculate the average of cells D2 through D8.',
              expectedHint: 'Use the AVERAGE function with a colon range D2:D8.',
              checkType: 'formula',
              expectedSubstring: '=AVERAGE(D2:D8)',
            },
          },
        ],
      },
      {
        id: 'ex-m4',
        title: 'Module 4: Data Management, Tables & Validation',
        levelStage: 'Intermediate',
        moduleSummary: 'Convert ranges into structured Excel Tables, sort, filter, and validate user inputs.',
        lessons: [
          {
            id: 'ex-m4-l1',
            title: 'Sorting, Filtering, Excel Tables & Data Validation',
            durationMinutes: 26,
            type: 'text',
            videoTitle: 'Excel Tables (Ctrl+T), Multi-Level Sorting & Dropdowns',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Converting a plain range into an official Excel Table (Ctrl + T) unlocks structured filtering, banded rows, and automatic formula fill.\n\n• Sorting: Order records A–Z, Z–A, or Highest to Lowest.\n• Filtering: Show only rows matching specific criteria (for example, Department = "Finance").\n• Data Validation: Restrict a cell to a dropdown list or valid numeric range (e.g., Scores between 0 and 100) so bad inputs are caught immediately.',
            resources: [
              makePdf(
                'res-ex-4-pdf',
                'Tables, Filtering & Data Validation Study Guide (PDF)',
                'ManaLearn_Excel_M4_DataManagement_Notes.pdf',
                'Module 4 Study Notes: Managing Clean Tables\n\nBenefits of Ctrl + T (Official Excel Tables):\n1. Auto-expanding ranges for charts and formulas.\n2. Built-in Filter dropdowns and Total Row toggle.\n3. Clean alternating row shading.\n\nData Validation Setup:\nData > Data Validation > Allow: List (for dropdown menus) or Whole Number (between 0 and 100 for exam scores).'
              ),
            ],
          },
        ],
      },
      {
        id: 'ex-m5',
        title: 'Module 5: Charts & Business Visualisation',
        levelStage: 'Intermediate',
        moduleSummary: 'Select the right chart type and format clean visual comparisons.',
        lessons: [
          {
            id: 'ex-m5-l1',
            title: 'Column, Bar, Line & Pie Charts',
            durationMinutes: 22,
            type: 'text',
            videoTitle: 'Choosing the Right Chart for Your Data Story',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Choose the chart that matches your story:\n• Column Chart: Best for comparing values across categories or months.\n• Bar Chart: Ideal when category labels are long.\n• Line Chart: Best for trends over continuous time.\n• Pie Chart: Use sparingly for parts of a whole with 5 or fewer slices.\n\nAlways give your chart a descriptive title, remove unnecessary clutter, and label axes with units.',
            resources: [
              makePdf(
                'res-ex-5-pdf',
                'Excel Charts & Visualisation Best Practices (PDF)',
                'ManaLearn_Excel_M5_Charts_Notes.pdf',
                'Module 5 Study Notes: Effective Chart Design\n\nChart Selection Matrix:\n- Category Comparison -> Clustered Column or Bar\n- Time Trend (Jan-Dec) -> Line Chart\n- Share of Total (<5 items) -> Pie or Doughnut\n\nPolish Checklist:\n1. Replace generic "Chart Title" with the key takeaway.\n2. Remove redundant legends on single-series charts.\n3. Start vertical value axes at zero for honest comparisons.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ex-m6',
        title: 'Module 6: Practical Capstone — Student Performance Sheet',
        levelStage: 'Advanced',
        moduleSummary: 'Combine formulas, IF logic, and charts into a complete deliverable.',
        lessons: [
          {
            id: 'ex-m6-l1',
            title: 'Capstone: Build & Analyse a Student Performance Sheet',
            durationMinutes: 35,
            type: 'project',
            videoTitle: 'Capstone Walkthrough: Grading Sheet & Comparison Chart',
            videoDurationMinutes: 18,
            videoStatus: 'coming-soon',
            content:
              'Project Brief:\n1. Enter 6 students with Math, Science, and Digital Skills scores.\n2. Calculate each student Total using =SUM(B2:D2).\n3. Calculate each student Average using =AVERAGE(B2:D2).\n4. Assign Pass/Merit grades using =IF(F2>=75,"Distinction","Pass").\n5. Build a clean Column Chart comparing student totals.\n\nOpen the Excel Practice Lab or submit your completed work under Assignments!',
            resources: [
              makePdf(
                'res-ex-6-pdf',
                'Capstone Project Rubric & Step Checklist (PDF)',
                'ManaLearn_Excel_M6_Capstone_Brief.pdf',
                'Module 6 Study Notes: Student Performance Capstone\n\nStep-by-Step Grading Checklist:\n[ ] Clean headers with bold styling and subtle fill\n[ ] Dynamic =SUM() totals per student\n[ ] Dynamic =AVERAGE() per student\n[ ] Conditional =IF() grade label\n[ ] Column chart comparing all students clearly\n[ ] Summary row showing Class Max (=MAX) and Class Average (=AVERAGE)'
              ),
              {
                id: 'res-ex-proj',
                title: 'Student Performance Starter Template (CSV)',
                fileType: 'XLSX',
                fileName: 'student_performance_starter.csv',
                content: 'Student,Math,Science,DigitalSkills\nKofi Boateng,82,78,91\nAmina Yusuf,90,88,94\nDavid Okafor,68,72,75\nGrace Mensah,95,92,89\nSamuel Ade,61,64,70\nChidi Nwosu,84,80,86\n',
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // MICROSOFT EXCEL — INTERMEDIATE (6 MODULES)
  // =========================================================================
  {
    id: 'excel-intermediate',
    title: 'Excel Intermediate: Lookups, Logic & PivotTables',
    category: 'Microsoft Excel',
    level: 'intermediate',
    description:
      'Level up your analytical workflow from conditional logic (IF, SUMIF, COUNTIF) and XLOOKUP/VLOOKUP table joins to Conditional Formatting, Data Cleaning, and dynamic PivotTables.',
    durationHours: 16,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.excelThumb,
    objectives: [
      'Automate decisions using IF, nested IF, IFS, SUMIF, and COUNTIF',
      'Merge datasets cleanly with XLOOKUP and VLOOKUP exact matches',
      'Highlight anomalies visually with Conditional Formatting rules',
      'Summarize thousands of rows in seconds using PivotTables and Slicers',
    ],
    topics: ['IF Functions', 'SUMIF and COUNTIF', 'Lookup Functions', 'XLOOKUP and VLOOKUP', 'Conditional Formatting', 'Data Validation', 'PivotTables'],
    published: true,
    modules: [
      {
        id: 'exi-m1',
        title: 'Module 1: Conditional Logic with IF, AND, OR & IFS',
        levelStage: 'Beginner',
        moduleSummary: 'Build decision-making spreadsheet rules using logical tests.',
        lessons: [
          {
            id: 'exi-m1-l1',
            title: 'IF, Nested IF & Multi-Condition IFS Rules',
            durationMinutes: 26,
            type: 'interactive',
            videoTitle: 'Logical Decisions with IF & IFS Functions',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Conditional functions evaluate rules across your data and return tailored outcomes.\n\n• Basic IF: =IF(B2>=50, "Pass", "Retake")\n• Combining conditions: =IF(AND(B2>=70, C2="Paid"), "Cleared", "Hold")\n• Multiple tiers with IFS: =IFS(B2>=85,"A", B2>=70,"B", B2>=50,"C", TRUE,"Retake")',
            codeExample: {
              language: 'excel',
              code: '=IF(C2>=70, "Approved", "Review")\n=IFS(B2>=85, "Distinction", B2>=65, "Credit", TRUE, "Pass")',
            },
            resources: [
              makePdf(
                'res-exi-1-pdf',
                'Conditional Logic & IF Rules Study Notes (PDF)',
                'ManaLearn_Excel_Int_M1_Logic_Notes.pdf',
                'Module 1 Study Notes: Logical Functions\n\nSyntax:\n=IF(logical_test, value_if_true, value_if_false)\n\nOperators:\n= (Equal), <> (Not Equal), > (Greater), < (Less), >=, <=\n\nCombining Logic:\n- AND(cond1, cond2): True only if ALL conditions pass.\n- OR(cond1, cond2): True if ANY condition passes.'
              ),
            ],
          },
        ],
      },
      {
        id: 'exi-m2',
        title: 'Module 2: Conditional Aggregation (SUMIF, COUNTIF, AVERAGEIF)',
        levelStage: 'Beginner',
        moduleSummary: 'Compute totals and counts that match specific business criteria.',
        lessons: [
          {
            id: 'exi-m2-l1',
            title: 'SUMIF, COUNTIF, SUMIFS & Wildcards',
            durationMinutes: 28,
            type: 'interactive',
            videoTitle: 'Targeted Summaries with SUMIFS & COUNTIFS',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Aggregate only the rows that matter:\n\n• =SUMIF(A2:A20, "Marketing", C2:C20) — Sums expenses only for Marketing.\n• =COUNTIF(D2:D20, ">=80") — Counts how many scores are 80 or higher.\n• =SUMIFS(sum_range, criteria_range1, criteria1, criteria_range2, criteria2) — Supports multiple filters simultaneously.',
            codeExample: {
              language: 'excel',
              code: '=SUMIF(B2:B50, "East", D2:D50)\n=COUNTIF(E2:E50, "Completed")\n=SUMIFS(D2:D50, B2:B50, "East", C2:C50, "Software")',
            },
            resources: [
              makePdf(
                'res-exi-2-pdf',
                'SUMIF & COUNTIF Cheat Sheet (PDF)',
                'ManaLearn_Excel_Int_M2_Aggregation_Notes.pdf',
                'Module 2 Study Notes: Conditional Aggregation\n\nRemember the argument order difference!\n- SUMIF(criteria_range, criteria, [sum_range])\n- SUMIFS(sum_range, criteria_range1, criteria1, ...)\n\nWildcard Matching:\n- "*Excel*" matches any text containing the word Excel.\n- "INV-???" matches INV- followed by exactly 3 characters.'
              ),
            ],
            practice: {
              prompt: 'Write a COUNTIF formula that counts how many cells in A2:A15 contain "Passed".',
              expectedHint: 'Use =COUNTIF(range, "criteria").',
              checkType: 'formula',
              expectedSubstring: '=COUNTIF(A2:A15,"Passed")',
            },
          },
        ],
      },
      {
        id: 'exi-m3',
        title: 'Module 3: Lookup Functions — XLOOKUP, VLOOKUP & INDEX/MATCH',
        levelStage: 'Intermediate',
        moduleSummary: 'Connect separate tables reliably without manual copy-paste.',
        lessons: [
          {
            id: 'exi-m3-l1',
            title: 'XLOOKUP and VLOOKUP Exact Match Mastery',
            durationMinutes: 30,
            type: 'text',
            videoTitle: 'From Legacy VLOOKUP to Modern XLOOKUP',
            videoDurationMinutes: 17,
            videoStatus: 'coming-soon',
            content:
              'Lookup functions connect tables together by matching a shared ID (such as Product ID or Student ID).\n\n• VLOOKUP(lookup_value, table_array, col_index, FALSE) — Always set the 4th argument to FALSE for exact matches.\n• XLOOKUP(lookup_value, lookup_array, return_array, "Not Found") — Modern replacement that searches left or right, never breaks when columns are inserted, and handles missing values gracefully.',
            codeExample: {
              language: 'excel',
              code: '=XLOOKUP(E2, A2:A100, C2:C100, "Not Found")\n=VLOOKUP(E2, $A$2:$C$100, 3, FALSE)',
            },
            resources: [
              makePdf(
                'res-exi-3-pdf',
                'Lookup Functions Comparison Guide (PDF)',
                'ManaLearn_Excel_Int_M3_Lookups_Notes.pdf',
                'Module 3 Study Notes: Lookups Mastery\n\nWhy XLOOKUP Beats VLOOKUP:\n1. Searches left OR right (VLOOKUP only searches rightward).\n2. Built-in if_not_found fallback (no ugly #N/A errors).\n3. Immune to inserting/deleting middle columns.\n\nIf supporting older Excel versions, combine INDEX(return_range, MATCH(key, key_range, 0)).'
              ),
            ],
          },
        ],
      },
      {
        id: 'exi-m4',
        title: 'Module 4: Conditional Formatting & Text/Date Cleaning',
        levelStage: 'Intermediate',
        moduleSummary: 'Clean messy imported data and spotlight KPIs automatically.',
        lessons: [
          {
            id: 'exi-m4-l1',
            title: 'TRIM, CLEAN, TEXTSPLIT & Conditional Formatting Rules',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Highlighting Exceptions & Cleaning Imported CSVs',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Real-world exports often arrive messy. Clean them cleanly with formulas:\n• =TRIM(A2) removes extra accidental spaces.\n• =PROPER(A2) capitalizes names cleanly.\n• =IFERROR(formula, "Check Input") replaces error codes with clear messages.\n\nThen apply Conditional Formatting (Highlight Cell Rules, Data Bars, Colour Scales) so overdue invoices or top scores stand out visually.',
            resources: [
              makePdf(
                'res-exi-4-pdf',
                'Data Cleaning & Conditional Formatting Notes (PDF)',
                'ManaLearn_Excel_Int_M4_Cleaning_Notes.pdf',
                'Module 4 Study Notes: Data Hygiene & Visual Alerts\n\nTop Text Cleaning Functions:\n- TRIM(): Removes leading/trailing/double spaces\n- PROPER() / UPPER() / LOWER(): Standardizes text casing\n- LEFT() / RIGHT() / MID(): Extracts codes or prefixes\n\nConditional Formatting Formula Rule Example:\nHighlight entire row when Status="Overdue": =$E2="Overdue"'
              ),
            ],
          },
        ],
      },
      {
        id: 'exi-m5',
        title: 'Module 5: PivotTables, Grouping & Interactive Slicers',
        levelStage: 'Advanced',
        moduleSummary: 'Summarise large transactional datasets dynamically without complex formulas.',
        lessons: [
          {
            id: 'exi-m5-l1',
            title: 'Building Dynamic PivotTables for Data Analysis',
            durationMinutes: 28,
            type: 'video',
            videoTitle: 'PivotTable Rows, Columns, Values & Slicers',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'A PivotTable summarizes raw transaction rows into an executive summary in seconds.\n\n1. Select any cell inside a clean Excel Table (Ctrl+T).\n2. Go to Insert > PivotTable.\n3. Drag Category into Rows, Region into Columns, and Revenue into Values.\n4. Right-click dates to Group by Month/Quarter.\n5. Add Slicers to filter multiple tables interactively with one click.',
            resources: [
              makePdf(
                'res-exi-5-pdf',
                'PivotTable & Slicers Field Guide (PDF)',
                'ManaLearn_Excel_Int_M5_PivotTables_Notes.pdf',
                'Module 5 Study Notes: PivotTables\n\nThe Four Areas:\n- Rows: Group labels down the left\n- Columns: Cross-tab categories across the top\n- Values: Numeric aggregations (Sum, Count, Average, % of Grand Total)\n- Filters / Slicers: Interactive visual filters\n\nTip: Always refresh PivotTables (Alt + F5) after source data updates.'
              ),
            ],
          },
        ],
      },
      {
        id: 'exi-m6',
        title: 'Module 6: Intermediate Capstone — Regional Sales Analysis',
        levelStage: 'Advanced',
        moduleSummary: 'Merge product lookups, SUMIFS KPIs, and PivotTables into one workbook.',
        lessons: [
          {
            id: 'exi-m6-l1',
            title: 'Capstone: Multi-Sheet Sales Report with XLOOKUP & PivotTables',
            durationMinutes: 35,
            type: 'project',
            videoTitle: 'End-to-End Intermediate Sales Analysis Walkthrough',
            videoDurationMinutes: 19,
            videoStatus: 'coming-soon',
            content:
              'Combine every Intermediate skill in one clean deliverable:\n1. Pull Product Prices onto an Orders sheet using XLOOKUP.\n2. Calculate Line Revenue (=Quantity * Price) and Commission tiers (=IF).\n3. Build a Regional Summary using SUMIFS and COUNTIFS.\n4. Create a PivotTable by Category and Quarter with a Region Slicer.',
            resources: [
              makePdf(
                'res-exi-6-pdf',
                'Intermediate Capstone Brief & Evaluation Checklist (PDF)',
                'ManaLearn_Excel_Int_M6_Capstone_Brief.pdf',
                'Module 6 Study Notes: Regional Sales Capstone\n\nWorkbook Architecture:\nSheet 1: Products (ID, Name, Category, UnitPrice)\nSheet 2: Orders (OrderID, Date, Region, ProductID, Qty, XLOOKUP Price, Total)\nSheet 3: Executive_Pivot (PivotTable + PivotChart + Slicers)\n\nTarget Outcome: Zero hardcoded lookups and 100% dynamic refresh.'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // MICROSOFT EXCEL — ADVANCED (6 MODULES)
  // =========================================================================
  {
    id: 'excel-advanced',
    title: 'Excel Advanced: Dashboards, Power Query & VBA Macros',
    category: 'Microsoft Excel',
    level: 'advanced',
    description:
      'Architect executive-ready multi-KPI dashboards, automate messy data imports with Power Query, perform financial scenario modeling, and write safe VBA automation macros.',
    durationHours: 18,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.excelThumb,
    objectives: [
      'Automate repeatable data cleaning pipelines using Power Query',
      'Use dynamic array formulas (FILTER, SORT, UNIQUE) cleanly',
      'Architect multi-KPI Excel dashboards connected with Slicers',
      'Record, inspect, and write custom VBA Macros safely',
    ],
    topics: ['Power Query', 'Dynamic Arrays', 'Data Analysis', 'Dashboard Creation', 'Introduction to VBA and Macros'],
    published: true,
    modules: [
      {
        id: 'exa-m1',
        title: 'Module 1: Dynamic Array Formulas (FILTER, UNIQUE, SORT)',
        levelStage: 'Beginner',
        moduleSummary: 'Replace complex CSE formulas with clean modern dynamic arrays.',
        lessons: [
          {
            id: 'exa-m1-l1',
            title: 'Spill Ranges with FILTER, SORT & UNIQUE',
            durationMinutes: 26,
            type: 'interactive',
            videoTitle: 'Modern Dynamic Arrays in Excel 365',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Dynamic array formulas return multiple results from a single cell and automatically "spill" into neighbouring cells.\n\n• =UNIQUE(B2:B200) extracts a distinct list of categories.\n• =SORT(UNIQUE(B2:B200)) sorts them alphabetically.\n• =FILTER(A2:E200, (C2:C200="West")*(E2:E200>=1000), "No Matches") extracts live filtered records.',
            codeExample: {
              language: 'excel',
              code: '=SORT(UNIQUE(B2:B100))\n=FILTER(A2:D100, D2:D100>=5000, "None")',
            },
            resources: [
              makePdf(
                'res-exa-1-pdf',
                'Dynamic Array Formulas Reference (PDF)',
                'ManaLearn_Excel_Adv_M1_DynamicArrays.pdf',
                'Module 1 Study Notes: Dynamic Arrays\n\nKey Operators:\n- # Spill Reference: Reference an entire dynamic spill range using A2#.\n- #SPILL! Error: Occurs if cells below the formula already contain text or inside an official Excel Table.'
              ),
            ],
          },
        ],
      },
      {
        id: 'exa-m2',
        title: 'Module 2: Power Query Data Transformation Pipelines',
        levelStage: 'Intermediate',
        moduleSummary: 'Import, unpivot, merge, and refresh multi-file datasets with zero manual edits.',
        lessons: [
          {
            id: 'exa-m2-l1',
            title: 'Get & Transform Data: Unpivoting, Merging & Refreshing',
            durationMinutes: 30,
            type: 'video',
            videoTitle: 'Automating Monthly CSV Cleanup with Power Query',
            videoDurationMinutes: 18,
            videoStatus: 'coming-soon',
            content:
              'Power Query records every cleanup step (removing blank rows, splitting columns, unpivoting monthly headers into clean rows) as a repeatable recipe.\n\nNext month, simply drop the new CSV into your folder and click Data > Refresh All—your entire cleaning pipeline runs in 2 seconds.',
            resources: [
              makePdf(
                'res-exa-2-pdf',
                'Power Query ETL Workflow Guide (PDF)',
                'ManaLearn_Excel_Adv_M2_PowerQuery.pdf',
                'Module 2 Study Notes: Power Query\n\nEssential Transformations:\n1. Use First Row as Headers\n2. Change Data Types explicitly (Text, Decimal, Date)\n3. Unpivot Other Columns (turns wide Jan-Dec columns into Date + Value rows)\n4. Merge Queries (Left Outer Join replaces slow VLOOKUPs across 100k+ rows)'
              ),
            ],
          },
        ],
      },
      {
        id: 'exa-m3',
        title: 'Module 3: Scenario Modeling & Financial Forecasting',
        levelStage: 'Intermediate',
        moduleSummary: 'Evaluate best/base/worst cases using Goal Seek, Data Tables, and XNPV.',
        lessons: [
          {
            id: 'exa-m3-l1',
            title: 'What-If Analysis: Goal Seek, Scenario Manager & Sensitivity',
            durationMinutes: 28,
            type: 'text',
            videoTitle: 'Sensitivity Modeling & Break-Even Analysis',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Financial and operational models separate blue-font Assumption Inputs from black-font Formulas.\n\n• Goal Seek finds the exact unit price or sales volume needed to hit a target profit.\n• Two-Variable Data Tables map profit across varying discount rates and unit costs simultaneously.',
            resources: [
              makePdf(
                'res-exa-3-pdf',
                'Financial Modeling & What-If Analysis Notes (PDF)',
                'ManaLearn_Excel_Adv_M3_Modeling.pdf',
                'Module 3 Study Notes: Scenario Modeling\n\nGolden Rule of Spreadsheet Modeling:\nNever hardcode assumptions inside formulas! Put tax rates, growth %, and unit costs in a dedicated Assumptions block.\n\nTools:\n- Data > What-If Analysis > Goal Seek\n- Data > What-If Analysis > Data Table'
              ),
            ],
          },
        ],
      },
      {
        id: 'exa-m4',
        title: 'Module 4: Executive Multi-KPI Dashboard Architecture',
        levelStage: 'Advanced',
        moduleSummary: 'Design clean, interactive executive scorecards powered by linked Slicers.',
        lessons: [
          {
            id: 'exa-m4-l1',
            title: 'Three-Layer Architecture & Slicer-Connected Visuals',
            durationMinutes: 30,
            type: 'interactive',
            videoTitle: 'Designing Clean Executive KPI Dashboards',
            videoDurationMinutes: 17,
            videoStatus: 'coming-soon',
            content:
              'Professional Excel dashboards separate Data, Calculation/Pivot Staging, and Presentation onto distinct sheets.\n\n1. Top KPI strip: Revenue, Gross Margin %, Active Customers, Variance vs Target.\n2. Middle row: Trend Line Chart + Category Breakdown Bar Chart.\n3. Slicer rail: Report Connections linking Region & Quarter slicers to every PivotChart simultaneously.',
            resources: [
              makePdf(
                'res-exa-4-pdf',
                'Executive Dashboard Layout Blueprint (PDF)',
                'ManaLearn_Excel_Adv_M4_Dashboards.pdf',
                'Module 4 Study Notes: Executive Dashboards\n\n3-Layer Architecture:\n1. Raw_Data (Excel Table or Power Query output)\n2. Calc_Staging (PivotTables + KPI staging cells)\n3. Executive_Dashboard (Zero gridlines, linked KPI cards, synced Slicers)\n\nVisual Hygiene: Turn off View > Gridlines on the presentation tab and limit palette to 2 brand colours + neutral greys.'
              ),
            ],
          },
        ],
      },
      {
        id: 'exa-m5',
        title: 'Module 5: Introduction to VBA & Recording Macros',
        levelStage: 'Advanced',
        moduleSummary: 'Automate repetitive formatting and PDF exports with Visual Basic for Applications.',
        lessons: [
          {
            id: 'exa-m5-l1',
            title: 'Macro Security, Macro Recorder & VBA Subroutines',
            durationMinutes: 32,
            type: 'interactive',
            videoTitle: 'Writing Your First Clean VBA Macro',
            videoDurationMinutes: 19,
            videoStatus: 'coming-soon',
            content:
              'When repetitive formatting or weekly PDF report exports consume hours, Excel VBA (Visual Basic for Applications) automates those steps reliably.\n\nSave macro-enabled workbooks as .xlsm, open the VBA Editor with Alt + F11, and wrap routines inside clean Sub ... End Sub blocks with Option Explicit enabled.',
            codeExample: {
              language: 'vba',
              code: 'Option Explicit\n\nSub FormatReportHeader()\n  With Range("A1:E1")\n    .Font.Bold = True\n    .Interior.Color = RGB(30, 64, 175)\n    .Font.Color = RGB(255, 255, 255)\n  End With\nEnd Sub',
            },
            resources: [
              makePdf(
                'res-exa-5-pdf',
                'VBA Macros & Automation Basics (PDF)',
                'ManaLearn_Excel_Adv_M5_VBA_Notes.pdf',
                'Module 5 Study Notes: Intro to VBA & Macros\n\nKey Concepts:\n- .xlsm format required to store macros.\n- Alt + F11 opens the Visual Basic Editor.\n- Always turn on Option Explicit to catch misspelled variable names.\n- Use Application.ScreenUpdating = False at start and = True at end to speed up large loops.'
              ),
            ],
          },
        ],
      },
      {
        id: 'exa-m6',
        title: 'Module 6: Advanced Capstone — Automated Management Cockpit',
        levelStage: 'Advanced',
        moduleSummary: 'Combine Power Query, dynamic arrays, KPI dashboarding, and a PDF-export macro.',
        lessons: [
          {
            id: 'exa-m6-l1',
            title: 'Capstone: End-to-End Automated Executive Workbook',
            durationMinutes: 40,
            type: 'project',
            videoTitle: 'Final Capstone Build & Code Review',
            videoDurationMinutes: 20,
            videoStatus: 'coming-soon',
            content:
              'Build a complete executive reporting system:\n1. Clean raw transactions via Power Query.\n2. Stage dynamic KPI summary metrics.\n3. Present an interactive Dashboard with Region & Year Slicers.\n4. Add a one-click VBA button that refreshes data and exports the Dashboard tab cleanly to PDF.',
            resources: [
              makePdf(
                'res-exa-6-pdf',
                'Advanced Excel Capstone Specification (PDF)',
                'ManaLearn_Excel_Adv_M6_Capstone.pdf',
                'Module 6 Capstone Specification:\nDeliverable Requirements:\n1. Power Query connection refreshing cleanly\n2. Dashboard tab with 4 KPI tiles, 2 charts, and 2 connected Slicers\n3. VBA subroutine ExportDashboardToPdf() wired to a clean shape button'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // MICROSOFT WORD — BEGINNER (6 MODULES)
  // =========================================================================
  {
    id: 'word-mastery',
    title: 'Microsoft Word: Formatting, Styles & Professional Documents',
    category: 'Microsoft Word',
    level: 'beginner',
    description:
      'Build solid document craftsmanship in Microsoft Word—from interface mastery, typography, and page layout to tables, headers, Styles, and polished business letters.',
    durationHours: 10,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.heroImage,
    objectives: [
      'Navigate the Word interface, typography, and paragraph spacing rules',
      'Configure Page Layout, Margins, Orientation, and Page Breaks cleanly',
      'Insert and style structured Tables, Images, and Smart Graphics',
      'Apply Styles, Headers, Footers, and Page Numbers professionally',
    ],
    topics: ['Introduction to Microsoft Word', 'Word Interface', 'Document Formatting', 'Font and Paragraph Formatting', 'Page Layout', 'Tables', 'Headers and Footers', 'Styles'],
    published: true,
    modules: [
      {
        id: 'wd-m1',
        title: 'Module 1: Introduction to Word & Workspace Setup',
        levelStage: 'Beginner',
        moduleSummary: 'Learn the Word Ribbon, Print Layout view, Show/Hide formatting marks, and saving formats.',
        lessons: [
          {
            id: 'wd-m1-l1',
            title: 'Navigating the Word Interface & Formatting Marks',
            durationMinutes: 18,
            type: 'video',
            videoTitle: 'Word Ribbon, Ruler & Formatting Marks Explained',
            videoDurationMinutes: 12,
            videoStatus: 'coming-soon',
            content:
              'Microsoft Word powers modern proposals, academic papers, letters, and contracts.\n\nToggle the Show/Hide ¶ button (Ctrl + *) on the Home tab to reveal hidden spaces, tabs, and paragraph breaks so layout issues are immediately visible.',
            resources: [
              makePdf(
                'res-wd-1-pdf',
                'Word Interface & Essential Shortcuts (PDF)',
                'ManaLearn_Word_M1_Interface_Notes.pdf',
                'Module 1 Study Notes: Microsoft Word Interface\n\nKey Areas:\n- File (Backstage): Save As .docx or Export directly to .pdf.\n- Home Tab: Fonts, Paragraph alignment, Line spacing, Styles.\n- View > Ruler: Control indents and tab stops accurately.\n- Shortcuts: Ctrl+B (Bold), Ctrl+Shift+N (Normal Style), Ctrl+Enter (Page Break).'
              ),
            ],
          },
        ],
      },
      {
        id: 'wd-m2',
        title: 'Module 2: Font, Paragraph Formatting & Clean Typography',
        levelStage: 'Beginner',
        moduleSummary: 'Replace extra blank Enter lines with true paragraph spacing and readable typography.',
        lessons: [
          {
            id: 'wd-m2-l1',
            title: 'Typography, Line Spacing & Paragraph Alignment',
            durationMinutes: 20,
            type: 'text',
            videoTitle: 'Professional Typography & Spacing Without Empty Enters',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Readable documents rely on consistent spacing rather than pressing Enter repeatedly.\n\n• Use Paragraph Spacing After (6pt–10pt) and 1.15 line spacing for body prose.\n• Pair one clean heading font with a legible body font (10.5pt–11.5pt).\n• Left-align body prose in most digital reports for even word spacing.',
            resources: [
              makePdf(
                'res-wd-2-pdf',
                'Document Typography & Spacing Guide (PDF)',
                'ManaLearn_Word_M2_Typography_Notes.pdf',
                'Module 2 Study Notes: Typography & Spacing\n\nChecklist:\n- Body size: 10.5pt to 11.5pt\n- Line height: 1.15 to 1.25\n- Space After Paragraph: 6pt to 8pt\n- Never stack multiple empty Enter lines to push text onto a new page; use Ctrl+Enter (Page Break) instead.'
              ),
            ],
          },
        ],
      },
      {
        id: 'wd-m3',
        title: 'Module 3: Page Layout, Margins & Section Breaks',
        levelStage: 'Beginner',
        moduleSummary: 'Control margins, Portrait/Landscape switching, and columns cleanly.',
        lessons: [
          {
            id: 'wd-m3-l1',
            title: 'Margins, Orientation & Mixing Portrait with Landscape Pages',
            durationMinutes: 22,
            type: 'interactive',
            videoTitle: 'Page Breaks vs Section Breaks in Word',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Use Margins (1 inch / 2.54 cm standard), Orientation (Portrait vs Landscape), and Next Page Section Breaks when inserting a wide landscape table inside an otherwise portrait report.',
            resources: [
              makePdf(
                'res-wd-3-pdf',
                'Page Layout & Section Breaks Notes (PDF)',
                'ManaLearn_Word_M3_Layout_Notes.pdf',
                'Module 3 Study Notes: Page Layout\n\nPage Break vs Section Break:\n- Page Break (Ctrl+Enter): Moves cursor to next page while keeping the same margins/orientation/headers.\n- Section Break (Next Page): Creates an independent layout zone so you can switch orientation to Landscape or customize page numbers.'
              ),
            ],
          },
        ],
      },
      {
        id: 'wd-m4',
        title: 'Module 4: Tables, Images & Visual Graphics',
        levelStage: 'Intermediate',
        moduleSummary: 'Structure crisp data tables and wrap images cleanly with captions.',
        lessons: [
          {
            id: 'wd-m4-l1',
            title: 'Repeating Table Headers, Text Wrapping & Picture Positioning',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Formatting Tables & Wrapping Images Professionally',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'When a table spans across two pages, enable Table Layout > Repeat Header Rows so readers never lose column context.\n\nSet image Text Wrapping to Square or Top and Bottom so text flows neatly around diagrams rather than jumping awkwardly.',
            resources: [
              makePdf(
                'res-wd-4-pdf',
                'Tables & Graphics Formatting Guide (PDF)',
                'ManaLearn_Word_M4_Tables_Notes.pdf',
                'Module 4 Study Notes: Tables & Graphics\n\nBest Practices:\n1. Turn on "Repeat Header Rows" on multi-page tables.\n2. Uncheck "Allow row to break across pages" so rows stay intact.\n3. Add cell padding (0.08" top/bottom) so text never touches borders.'
              ),
            ],
          },
        ],
      },
      {
        id: 'wd-m5',
        title: 'Module 5: Headers, Footers, Page Numbers & Styles',
        levelStage: 'Intermediate',
        moduleSummary: 'Use built-in Heading Styles and clean Headers/Footers across multi-page documents.',
        lessons: [
          {
            id: 'wd-m5-l1',
            title: 'Heading Styles, Automated Table of Contents & Headers',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Using Styles to Power Your Table of Contents',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Instead of manually bolding headings, apply Heading 1 and Heading 2 Styles.\n\nOnce Styles are applied, go to References > Table of Contents to build an automatically updating index with accurate page numbers. Use Insert > Header & Footer to place document titles and page numbers cleanly, and enable Different First Page on cover sheets.',
            resources: [
              makePdf(
                'res-wd-5-pdf',
                'Styles, Headers & Table of Contents Notes (PDF)',
                'ManaLearn_Word_M5_Styles_Notes.pdf',
                'Module 5 Study Notes: Styles & Headers\n\nWhy Styles Save Hours:\n- Modifying "Heading 1" updates every chapter title at once.\n- Enables the Navigation Pane (Ctrl + F) to jump between sections.\n- Automatically generates and updates the Table of Contents (F9).'
              ),
            ],
          },
        ],
      },
      {
        id: 'wd-m6',
        title: 'Module 6: Practical Project — Formal Letter & Training Proposal',
        levelStage: 'Advanced',
        moduleSummary: 'Produce a structured business letter and multi-page proposal ready for PDF export.',
        lessons: [
          {
            id: 'wd-m6-l1',
            title: 'Capstone: Professional Letter & Branded Proposal Document',
            durationMinutes: 30,
            type: 'project',
            videoTitle: 'Word Capstone Document Review & PDF Export',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Assemble a clean formal letter and 2-page training proposal using Heading Styles, a formatted budget table with repeating headers, consistent margins, header/footer page numbering, and export directly to PDF.',
            resources: [
              makePdf(
                'res-wd-6-pdf',
                'Formal Business Letter & Proposal Checklist (PDF)',
                'ManaLearn_Word_M6_Capstone_Checklist.pdf',
                'Module 6 Study Notes: Business Letters & Proposals\n\nChecklist:\n1. Clean sender letterhead + recipient block + subject line\n2. Heading 1 / Heading 2 Styles applied consistently\n3. Budget table with bold header row and right-aligned numbers\n4. Page numbers hidden on page 1 ("Different First Page")'
              ),
              {
                id: 'res-wd-1',
                title: 'Professional Business Letter Starter Outline',
                fileType: 'DOCX',
                fileName: 'ManaLearn_Business_Letter_Template.txt',
                content: '[Sender Name]\n[Organization]\n[Date]\n\nDear [Recipient Name],\n\nSubject: Project Proposal Update\n\nBody paragraph...\n\nSincerely,\n[Your Name]\n',
              },
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // MICROSOFT WORD — INTERMEDIATE/ADVANCED (6 MODULES)
  // =========================================================================
  {
    id: 'word-advanced',
    title: 'Microsoft Word Advanced: CVs, Mail Merge & Long Reports',
    category: 'Microsoft Word',
    level: 'advanced',
    description:
      'Master automated Mail Merge campaigns, executive CVs and resumes, citations, cross-references, tracked collaborative reviews, and reusable enterprise templates.',
    durationHours: 12,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.heroImage,
    objectives: [
      'Design high-impact CVs and resumes with borderless layout tables',
      'Automate personalized letters and certificates using Mail Merge',
      'Manage citations, footnotes, captions, and cross-references in long reports',
      'Collaborate cleanly using Track Changes, Comments, and Compare Documents',
    ],
    topics: ['Mail Merge', 'Professional Letters', 'Reports', 'CV and Resume Creation', 'Table of Contents', 'Practical Projects'],
    published: true,
    modules: [
      {
        id: 'wda-m1',
        title: 'Module 1: Executive CV & Resume Engineering',
        levelStage: 'Beginner',
        moduleSummary: 'Structure ATS-friendly CVs with crisp tab stops and outcome-driven bullets.',
        lessons: [
          {
            id: 'wda-m1-l1',
            title: 'CV Structure, Right-Aligned Dates & Export to PDF',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Designing an ATS-Friendly Executive CV in Word',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'For CVs and Resumes: keep to 1–2 pages, align dates consistently on the right using Right Tab Stops (never spaces!), lead bullet points with measurable outcomes, and always export to PDF before sending so formatting never shifts.',
            resources: [
              makePdf(
                'res-wda-1-pdf',
                'ATS-Friendly CV & Resume Design Guide (PDF)',
                'ManaLearn_Word_Adv_M1_CV_Guide.pdf',
                'Module 1 Study Notes: CV & Resume Design\n\nATS Compliance Rules:\n1. Avoid placing critical contact info inside Header/Footer boxes where older parsers miss it.\n2. Use clean standard headings: Summary, Experience, Skills, Education.\n3. Align employment dates flush right using a single Right Tab Stop.'
              ),
            ],
          },
        ],
      },
      {
        id: 'wda-m2',
        title: 'Module 2: Mail Merge Automation with Excel Lists',
        levelStage: 'Intermediate',
        moduleSummary: 'Generate 200+ personalized letters, invitations, or certificates in one click.',
        lessons: [
          {
            id: 'wda-m2-l1',
            title: 'Connecting Word Templates to Excel Data Sources',
            durationMinutes: 28,
            type: 'video',
            videoTitle: 'End-to-End Mail Merge Walkthrough',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Mail Merge connects a Word letter template to an Excel recipient spreadsheet.\n\nSteps:\n1. Mailings > Start Mail Merge > Letters.\n2. Select Recipients > Use an Existing List (choose your clean .xlsx sheet).\n3. Insert Merge Fields («FirstName», «CourseTitle», «Date»).\n4. Preview Results and click Finish & Merge.',
            resources: [
              makePdf(
                'res-wda-2-pdf',
                'Mail Merge Step-by-Step Reference (PDF)',
                'ManaLearn_Word_Adv_M2_MailMerge.pdf',
                'Module 2 Study Notes: Mail Merge\n\nChecklist Before Merging:\n- Ensure Excel headers have no blank cells or special punctuation.\n- Format dates and currencies properly or apply numeric switches (\\# "$#,##0.00").\n- Always test Preview Results on records 1, 2, and the last row before printing.'
              ),
            ],
          },
        ],
      },
      {
        id: 'wda-m3',
        title: 'Module 3: Long Reports, Cross-References & Figure Captions',
        levelStage: 'Intermediate',
        moduleSummary: 'Auto-number figures, tables, and cross-references across 50-page reports.',
        lessons: [
          {
            id: 'wda-m3-l1',
            title: 'Captions, List of Figures & Dynamic Cross-References',
            durationMinutes: 25,
            type: 'text',
            videoTitle: 'Managing Multi-Chapter Reports Effortlessly',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Right-click any chart or table and select Insert Caption ("Figure 1: Quarterly Growth").\n\nIf you later insert a new chart earlier in the report, Word automatically renumbers every subsequent figure and updates cross-references ("see Figure 2") when you select all (Ctrl+A) and press F9.',
            resources: [
              makePdf(
                'res-wda-3-pdf',
                'Long Report Captions & References Guide (PDF)',
                'ManaLearn_Word_Adv_M3_LongReports.pdf',
                'Module 3 Study Notes: Long Report Automation\n\nTools on References Tab:\n- Insert Caption: Auto-numbered Figure & Table labels\n- Insert Table of Figures: Instant figure index\n- Cross-reference: Links prose directly to numbered headings or figures'
              ),
            ],
          },
        ],
      },
      {
        id: 'wda-m4',
        title: 'Module 4: Citations, Bibliographies & Footnotes',
        levelStage: 'Intermediate',
        moduleSummary: 'Manage APA/IEEE/MLA sources cleanly using Word Reference Manager.',
        lessons: [
          {
            id: 'wda-m4-l1',
            title: 'Managing Sources, In-Text Citations & Bibliographies',
            durationMinutes: 22,
            type: 'text',
            videoTitle: 'Academic & Policy Citation Workflows',
            videoDurationMinutes: 12,
            videoStatus: 'coming-soon',
            content:
              'Store books, journals, and web sources once in References > Manage Sources, insert citations anywhere, and generate a formatted Bibliography in APA, MLA, or Chicago style in one click.',
            resources: [
              makePdf(
                'res-wda-4-pdf',
                'Citations, Footnotes & Bibliography Notes (PDF)',
                'ManaLearn_Word_Adv_M4_Citations.pdf',
                'Module 4 Study Notes: Citations & Footnotes\n\nDifference:\n- Footnote (Ctrl+Alt+F): Note placed at the bottom of the current page.\n- Endnote (Ctrl+Alt+D): Collected at the end of the section or document.\n- Bibliography: Automatically pulls all cited sources in APA/MLA format.'
              ),
            ],
          },
        ],
      },
      {
        id: 'wda-m5',
        title: 'Module 5: Track Changes, Comments & Document Protection',
        levelStage: 'Advanced',
        moduleSummary: 'Review drafts with stakeholders, compare versions, and lock sensitive templates.',
        lessons: [
          {
            id: 'wda-m5-l1',
            title: 'Editorial Collaboration, Compare & Restrict Editing',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Collaborative Editing & Document Comparison',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Enable Review > Track Changes before editing a colleague draft so additions and deletions remain auditable.\n\nUse Review > Compare to spot silent edits between two un-tracked versions, and Restrict Editing to protect form templates.',
            resources: [
              makePdf(
                'res-wda-5-pdf',
                'Track Changes & Document Review Playbook (PDF)',
                'ManaLearn_Word_Adv_M5_Reviewing.pdf',
                'Module 5 Study Notes: Reviewing & Protection\n\nDisplay Modes:\n- Simple Markup: Clean reading view with red margin bars\n- All Markup: Shows every insertion and deletion inline\n- No Markup: Previews how the final accepted document will look'
              ),
            ],
          },
        ],
      },
      {
        id: 'wda-m6',
        title: 'Module 6: Capstone — Executive Report & Mail Merge Pack',
        levelStage: 'Advanced',
        moduleSummary: 'Deliver a multi-section executive report and automated cover letter merge.',
        lessons: [
          {
            id: 'wda-m6-l1',
            title: 'Capstone: Enterprise Report + Personalized Recipient Letters',
            durationMinutes: 35,
            type: 'project',
            videoTitle: 'Word Advanced Capstone Overview',
            videoDurationMinutes: 17,
            videoStatus: 'coming-soon',
            content:
              'Complete a formal multi-section report featuring an automated Table of Contents, numbered Figure Captions, citations, Section Breaks separating cover/body/landscape appendix, and a Mail Merge cover letter template.',
            resources: [
              makePdf(
                'res-wda-6-pdf',
                'Advanced Word Capstone Specification (PDF)',
                'ManaLearn_Word_Adv_M6_Capstone.pdf',
                'Module 6 Study Notes: Word Advanced Capstone\n\nSubmission Checklist:\n1. Cover page with Different First Page enabled\n2. Automated Table of Contents + Table of Figures\n3. At least 1 Landscape Section Break page for wide tables\n4. Mail Merge template linked to 5 sample recipients'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // MICROSOFT POWERPOINT — BEGINNER TO INTERMEDIATE (6 MODULES)
  // =========================================================================
  {
    id: 'powerpoint-storytelling',
    title: 'Microsoft PowerPoint: Slide Creation, Design & Visual Storytelling',
    category: 'Microsoft PowerPoint',
    level: 'beginner',
    description:
      'Transform cluttered bullet slides into crisp, persuasive presentations using Slide Layouts, Themes, SmartArt, Charts, subtle Transitions, and Presenter View.',
    durationHours: 10,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.heroImage,
    objectives: [
      'Structure clean slide layouts with strong visual hierarchy',
      'Use Themes, SmartArt, high-resolution imagery, and embedded data charts',
      'Apply restrained Transitions, Animations, and Presenter View notes',
      'Deliver persuasive storytelling presentations for business and education',
    ],
    topics: ['Introduction to PowerPoint', 'Slide Creation', 'Presentation Design', 'Themes and Layouts', 'Images and Graphics', 'SmartArt', 'Charts', 'Animations', 'Transitions', 'Presenter View', 'Storytelling'],
    published: true,
    modules: [
      {
        id: 'ppt-m1',
        title: 'Module 1: Introduction to PowerPoint & Slide Architecture',
        levelStage: 'Beginner',
        moduleSummary: 'Understand Slide Layouts, Placeholders, Aspect Ratio (16:9), and one-idea-per-slide discipline.',
        lessons: [
          {
            id: 'ppt-m1-l1',
            title: 'Slide Layouts, Visual Hierarchy & The 6x6 Rule',
            durationMinutes: 20,
            type: 'video',
            videoTitle: 'Structuring Clean 16:9 Slides Without Clutter',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Great presentations follow one core rule: one key idea per slide.\n\n• Keep text concise (6–8 words per bullet max) so your audience listens to you instead of reading a wall of prose.\n• Always pick an appropriate Slide Layout (Title + Content, Two Content, Section Header) rather than drawing disconnected text boxes.',
            resources: [
              makePdf(
                'res-ppt-1-pdf',
                'PowerPoint Slide Architecture & Hierarchy Notes (PDF)',
                'ManaLearn_PowerPoint_M1_Architecture.pdf',
                'Module 1 Study Notes: Slide Architecture\n\nCore Rules:\n1. Minimum 18pt body text so the back row can read effortlessly.\n2. Leave 30%+ open whitespace on every slide.\n3. Replace paragraph walls with a clear headline takeaway + 3 short supporting points.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppt-m2',
        title: 'Module 2: Themes, Colour Systems & Alignment Guides',
        levelStage: 'Beginner',
        moduleSummary: 'Establish consistent typography, brand colour contrast, and grid alignment.',
        lessons: [
          {
            id: 'ppt-m2-l1',
            title: 'Customising Themes, Grids & Smart Alignment',
            durationMinutes: 20,
            type: 'text',
            videoTitle: 'Align, Distribute & Brand Theme Consistency',
            videoDurationMinutes: 12,
            videoStatus: 'coming-soon',
            content:
              'Never eyeball object alignment. Select multiple shapes and use Arrange > Align Left / Distribute Horizontally so cards snap onto an exact grid.\n\nUse View > Guides to enforce consistent margins across every slide.',
            resources: [
              makePdf(
                'res-ppt-2-pdf',
                'Themes, Colour Contrast & Alignment Guide (PDF)',
                'ManaLearn_PowerPoint_M2_Themes.pdf',
                'Module 2 Study Notes: Themes & Grids\n\n60-30-10 Slide Palette:\n- 60% Clean neutral slide background (white or deep navy)\n- 30% Subtle surface cards or slate typography\n- 10% High-contrast primary accent colour reserved for key metrics and focal callouts'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppt-m3',
        title: 'Module 3: Images, Icons & SmartArt Process Diagrams',
        levelStage: 'Intermediate',
        moduleSummary: 'Replace dense text lists with crisp SmartArt timelines, icons, and cropped imagery.',
        lessons: [
          {
            id: 'ppt-m3-l1',
            title: 'SmartArt Flows, Cropping Images & Visual Metaphors',
            durationMinutes: 22,
            type: 'interactive',
            videoTitle: 'Converting Bullet Lists into Visual SmartArt',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Convert step-by-step text bullets into clean SmartArt Process Diagrams right from the Home tab.\n\nUse Picture Format > Crop > Aspect Ratio to trim photos proportionally—never stretch or squish images by dragging side handles!',
            resources: [
              makePdf(
                'res-ppt-3-pdf',
                'SmartArt & Visual Media Best Practices (PDF)',
                'ManaLearn_PowerPoint_M3_Visuals.pdf',
                'Module 3 Study Notes: Images & SmartArt\n\nChecklist:\n- Hold Shift while resizing to lock proportions.\n- Use dark translucent overlays (40-50% black/navy) behind white text placed over photos.\n- Prefer crisp vector icons over pixelated clipart.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppt-m4',
        title: 'Module 4: Data Charts & Highlighting Insights',
        levelStage: 'Intermediate',
        moduleSummary: 'Turn raw spreadsheet numbers into high-signal presentation charts.',
        lessons: [
          {
            id: 'ppt-m4-l1',
            title: 'Spotlight Chart Storytelling & Action Titles',
            durationMinutes: 24,
            type: 'interactive',
            videoTitle: 'Highlighting the Single Data Series That Matters',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Your slide title should state the insight ("Digital Skills Enrolment Rose 42% in Q3"), not just the label ("Enrolment Chart").\n\nGrey out secondary bars and apply your bold blue accent colour exclusively to the bar or trendline you want executives to remember.',
            resources: [
              makePdf(
                'res-ppt-4-pdf',
                'Presentation Data Storytelling Notes (PDF)',
                'ManaLearn_PowerPoint_M4_Charts.pdf',
                'Module 4 Study Notes: Data Slides\n\n3-Step Chart Polish:\n1. Delete redundant gridlines and raw decimal clutter.\n2. Put data labels directly onto key bars instead of forcing viewers to trace across to a Y-axis.\n3. Add a concise callout box pointing to the inflection point.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppt-m5',
        title: 'Module 5: Restraint in Animations, Transitions & Presenter View',
        levelStage: 'Intermediate',
        moduleSummary: 'Use subtle Fade/Morph transitions and run confident talks via Presenter View.',
        lessons: [
          {
            id: 'ppt-m5-l1',
            title: 'Fade/Morph Transitions, Progressive Reveal & Presenter View',
            durationMinutes: 20,
            type: 'text',
            videoTitle: 'Using Morph Transition & Presenter View Like a Pro',
            videoDurationMinutes: 13,
            videoStatus: 'coming-soon',
            content:
              'Use subtle Morph or Fade transitions (0.4s–0.6s) rather than distracting bounces or spins.\n\nIn Presenter View, your audience sees only the clean slide while your laptop screen displays Speaker Notes, the next slide preview, and a live presentation timer.',
            resources: [
              makePdf(
                'res-ppt-5-pdf',
                'Animations & Presenter View Quick Reference (PDF)',
                'ManaLearn_PowerPoint_M5_Presenter.pdf',
                'Module 5 Study Notes: Delivery & Motion\n\nPresenter Shortcuts:\n- F5: Start from Slide 1\n- Shift + F5: Start from Current Slide\n- B / W: Blackout or Whiteout screen during Q&A so eyes return to the speaker'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppt-m6',
        title: 'Module 6: Practical Project — Story-Driven Presentation Deck',
        levelStage: 'Advanced',
        moduleSummary: 'Build a cohesive 8-slide narrative deck from problem framing to call-to-action.',
        lessons: [
          {
            id: 'ppt-m6-l1',
            title: 'Capstone: 8-Slide Visual Storytelling Presentation',
            durationMinutes: 30,
            type: 'project',
            videoTitle: 'Capstone Deck Critique & Narrative Arc Review',
            videoDurationMinutes: 16,
            videoStatus: 'coming-soon',
            content:
              'Design an 8-slide deck presenting a digital training initiative:\n1. Cover Slide\n2. Problem & Opportunity\n3. Proposed Solution (SmartArt)\n4. Curriculum Roadmap\n5. Projected Impact (Spotlight Chart)\n6. Implementation Timeline\n7. Budget Summary Table\n8. Clear Call-to-Action & Speaker Notes.',
            resources: [
              makePdf(
                'res-ppt-6-pdf',
                'Presentation Capstone Storyboard Rubric (PDF)',
                'ManaLearn_PowerPoint_M6_Capstone.pdf',
                'Module 6 Capstone Brief:\n8-Slide Story Arc:\nSlide 1: Hook & Context\nSlides 2-3: Problem -> Solution\nSlides 4-6: Evidence, Roadmap & Data Chart\nSlide 7-8: Resources & Clear Decision Ask\n\nRemember: Include concise Speaker Notes on every slide!'
              ),
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // MICROSOFT POWERPOINT — ADVANCED (6 MODULES)
  // =========================================================================
  {
    id: 'powerpoint-advanced',
    title: 'PowerPoint Advanced: Slide Masters, Motion & Executive Decks',
    category: 'Microsoft PowerPoint',
    level: 'advanced',
    description:
      'Build reusable corporate Slide Master systems, cinematic Morph animations, interactive hyperlink navigation, live Excel-linked charts, and boardroom-grade pitch decks.',
    durationHours: 12,
    instructorId: 'inst-amara',
    instructorName: 'Amara Mensah',
    thumbnail: ASSETS.heroImage,
    objectives: [
      'Architect custom Slide Master templates with locked logos and typography',
      'Create smooth Morph zoom sequences and interactive Summary Zoom menus',
      'Embed linked Excel charts that update presentation metrics cleanly',
      'Structure investor, boardroom, and keynote pitch decks',
    ],
    topics: ['Themes and Layouts', 'Presentation Design', 'Animations', 'Charts', 'Storytelling', 'Professional Presentation Projects'],
    published: true,
    modules: [
      {
        id: 'ppta-m1',
        title: 'Module 1: Slide Master Systems & Custom Layout Grids',
        levelStage: 'Beginner',
        moduleSummary: 'Build scalable company slide templates from View > Slide Master.',
        lessons: [
          {
            id: 'ppta-m1-l1',
            title: 'Master Slide Hierarchy, Custom Placeholders & Theme Fonts',
            durationMinutes: 25,
            type: 'interactive',
            videoTitle: 'Engineering a Reusable Corporate Slide Master',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Open View > Slide Master to define brand footers, slide numbers, logo placement, and custom multi-column content placeholders once—so every team member builds consistent decks effortlessly.',
            resources: [
              makePdf(
                'res-ppta-1-pdf',
                'Slide Master Engineering Guide (PDF)',
                'ManaLearn_PPT_Adv_M1_SlideMaster.pdf',
                'Module 1 Study Notes: Slide Masters\n\nRule of Hierarchy:\n- Parent Master Slide (top): Sets global logo, footer, font pair, and colour palette.\n- Child Layouts: Title, Section Divider, 2-Column Comparison, Chart + Takeaway.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppta-m2',
        title: 'Module 2: Advanced Morph Choreography & Zoom Menus',
        levelStage: 'Intermediate',
        moduleSummary: 'Use !! naming syntax in Morph and Slide Zoom for fluid non-linear talks.',
        lessons: [
          {
            id: 'ppta-m2-l1',
            title: 'Morph Match Syntax (!!object) & Interactive Summary Zoom',
            durationMinutes: 26,
            type: 'video',
            videoTitle: 'Cinematic Morph Panning & Summary Zoom Navigation',
            videoDurationMinutes: 15,
            videoStatus: 'coming-soon',
            content:
              'Prefix object names in the Selection Pane with two exclamation marks (e.g., !!hero_card) to force PowerPoint Morph to animate smoothly between completely different shapes across slides.\n\nUse Insert > Zoom > Summary Zoom to jump dynamically to any chapter during live executive Q&A.',
            resources: [
              makePdf(
                'res-ppta-2-pdf',
                'Morph Syntax & Interactive Zoom Guide (PDF)',
                'ManaLearn_PPT_Adv_M2_MorphZoom.pdf',
                'Module 2 Study Notes: Morph & Zoom\n\nPro Technique:\n1. Open Home > Select > Selection Pane.\n2. Name matching objects !!banner on Slide A and Slide B.\n3. Apply Transitions > Morph (0.75s) for seamless scaling and movement.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppta-m3',
        title: 'Module 3: Linking Live Excel Data & Custom Infographics',
        levelStage: 'Intermediate',
        moduleSummary: 'Sync live Excel charts cleanly and design vector-sharp KPI infographics.',
        lessons: [
          {
            id: 'ppta-m3-l1',
            title: 'Linked Excel Charts & Merging Vector Shapes',
            durationMinutes: 24,
            type: 'text',
            videoTitle: 'Merge Shapes (Union, Subtract) & Linked Charts',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Use Shape Format > Merge Shapes (Union, Combine, Subtract) to craft custom vector diagrams and clean cutout frames without leaving PowerPoint.',
            resources: [
              makePdf(
                'res-ppta-3-pdf',
                'Custom Vector Infographics & Data Linking (PDF)',
                'ManaLearn_PPT_Adv_M3_Infographics.pdf',
                'Module 3 Study Notes: Infographics\n\nMerge Shapes Operations:\n- Union: Combines shapes into one vector.\n- Subtract: Cuts top shape out of bottom shape (ideal for ring KPI gauges).\n- Intersect: Keeps overlapping region.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppta-m4',
        title: 'Module 4: Executive Persuasion & Pyramid Principle Structuring',
        levelStage: 'Advanced',
        moduleSummary: 'Lead with the answer first using Minto Pyramid action headlines.',
        lessons: [
          {
            id: 'ppta-m4-l1',
            title: 'Situation-Complication-Resolution & Boardroom Read-Aheads',
            durationMinutes: 24,
            type: 'text',
            videoTitle: 'Structuring High-Stakes Executive Recommendations',
            videoDurationMinutes: 14,
            videoStatus: 'coming-soon',
            content:
              'Executives decide fast: put your core recommendation on Slide 2 (Executive Summary), then prove it across structured horizontal storyboards where reading only the slide titles tells the entire argument.',
            resources: [
              makePdf(
                'res-ppta-4-pdf',
                'Executive Storytelling & Action Titles Playbook (PDF)',
                'ManaLearn_PPT_Adv_M4_Storytelling.pdf',
                'Module 4 Study Notes: Executive Storytelling\n\nThe Horizontal Story Test:\nRead ONLY the headline of Slides 1 through 10 aloud. Does it form a clear, logical narrative? If not, rewrite each title as a complete takeaway sentence.'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppta-m5',
        title: 'Module 5: Accessibility, Handouts & Video/PDF Export',
        levelStage: 'Advanced',
        moduleSummary: 'Ensure WCAG contrast, alt-text, clean handout PDFs, and embedded narration.',
        lessons: [
          {
            id: 'ppta-m5-l1',
            title: 'Accessibility Checker, Alt-Text & High-Res Exports',
            durationMinutes: 20,
            type: 'interactive',
            videoTitle: 'Making Decks Accessible & Exporting Clean Handouts',
            videoDurationMinutes: 11,
            videoStatus: 'coming-soon',
            content:
              'Run Review > Check Accessibility to verify Reading Order, colour contrast, and meaningful Alt Text on charts before distributing your deck externally.',
            resources: [
              makePdf(
                'res-ppta-5-pdf',
                'Accessible Presentation & Export Checklist (PDF)',
                'ManaLearn_PPT_Adv_M5_Accessibility.pdf',
                'Module 5 Study Notes: Accessibility\n\nChecklist:\n- Alt Text added to all informative images and charts\n- Reading Order verified inside Accessibility pane\n- Minimum 4.5:1 text contrast on all slides'
              ),
            ],
          },
        ],
      },
      {
        id: 'ppta-m6',
        title: 'Module 6: Capstone — Branded Boardroom Pitch Deck (.potx + .pdf)',
        levelStage: 'Advanced',
        moduleSummary: 'Create a custom Slide Master template and deliver a 10-slide executive deck.',
        lessons: [
          {
            id: 'ppta-m6-l1',
            title: 'Capstone: Custom Master Template & Executive Pitch Deck',
            durationMinutes: 35,
            type: 'project',
            videoTitle: 'Boardroom Pitch Deck Capstone Guide',
            videoDurationMinutes: 18,
            videoStatus: 'coming-soon',
            content:
              'Deliver a cohesive 10-slide boardroom pitch built atop your own Slide Master layouts, featuring a Summary Zoom agenda, spotlight charts, Morph transitions, and a clean PDF read-ahead handout.',
            resources: [
              makePdf(
                'res-ppta-6-pdf',
                'Boardroom Pitch Deck Capstone Brief (PDF)',
                'ManaLearn_PPT_Adv_M6_Capstone.pdf',
                'Module 6 Study Notes: Executive Pitch Capstone\n\nRequirements:\n1. Custom Slide Master with 4 reusable layouts\n2. Action titles passing the Horizontal Story Test\n3. At least 2 Morph transitions & 1 spotlight data slide\n4. Clean Accessibility Checker score'
              ),
            ],
          },
        ],
      },
    ],
  },
];
