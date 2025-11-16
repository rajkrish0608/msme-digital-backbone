# Implementation Plan

## Overview

This implementation plan breaks down the MSME Digital Backbone application into discrete, actionable coding tasks. Each task builds incrementally on previous work, ensuring the application remains functional at every step. Tasks are organized to implement core functionality first, followed by enhancements.

---

- [x] 1. Initialize project structure and configure development environment
  - Create monorepo structure with separate client and server directories
  - Initialize Vite React TypeScript project for frontend
  - Initialize Node.js TypeScript project for backend with Express
  - Configure ESLint, Prettier, and TypeScript configs for both projects
  - Set up package.json scripts for concurrent development
  - Create .env.example files with required environment variables
  - _Requirements: 9.4_

- [ ] 2. Set up database schema and ORM
  - [x] 2.1 Create Prisma schema with User, Customer, Invoice, InvoiceLineItem, and Expense models
    - Define all fields, relationships, and indexes as specified in design
    - Add enums for InvoiceStatus and ExpenseCategory
    - _Requirements: 1.1, 3.2, 4.1_
  
  - [x] 2.2 Create and run initial database migration
    - Generate Prisma client
    - Test database connection
    - _Requirements: 1.1_
  
  - [x] 2.3 Create database seed script with demo data
    - Create demo user with credentials (demo@msme.com / Demo@123)
    - Generate 5 sample customers
    - Generate 10 sample invoices spanning last 6 months
    - Generate 15 sample expenses spanning last 6 months
    - Use realistic INR amounts (₹10,000 - ₹2,00,000)
    - _Requirements: 1.1, 3.2, 4.1_

- [ ] 3. Implement authentication system
  - [x] 3.1 Create password hashing utility using bcrypt
    - Implement hash and compare functions
    - Use salt rounds of 10
    - _Requirements: 9.1_
  
  - [x] 3.2 Create JWT utility functions
    - Implement token generation with 24-hour expiry
    - Implement token verification
    - Add JWT payload type definitions
    - _Requirements: 1.2, 9.2_
  
  - [x] 3.3 Implement auth service layer
    - Create register function with password hashing
    - Create login function with credential validation
    - Return user data and JWT token
    - _Requirements: 1.1, 1.2, 1.3_
  
  - [x] 3.4 Create auth middleware for protected routes
    - Extract and verify JWT from Authorization header
    - Attach user ID to request object
    - Return 401 for invalid/missing tokens
    - _Requirements: 1.5, 9.2_
  
  - [x] 3.5 Implement auth API endpoints
    - POST /api/auth/register endpoint
    - POST /api/auth/login endpoint
    - GET /api/auth/me endpoint (protected)
    - Add input validation middleware
    - _Requirements: 1.1, 1.2, 1.4_

- [ ] 4. Build invoice management backend
  - [x] 4.1 Create invoice service layer
    - Implement createInvoice with line item calculations
    - Implement getInvoices with filtering by date range
    - Implement getInvoiceById
    - Implement updateInvoice
    - Auto-calculate subtotal, CGST, SGST, IGST, and total
    - Generate unique invoice numbers
    - _Requirements: 3.1, 3.2, 3.3_
  
  - [x] 4.2 Implement PDF generation service
    - Create PDF template with GST format
    - Include GSTIN field, business details, customer details
    - Add line items table with tax breakdown
    - Display CGST, SGST, IGST totals
    - Format currency as INR
    - _Requirements: 3.5_
  
  - [x] 4.3 Create invoice API endpoints
    - GET /api/invoices (with query params for date filtering)
    - POST /api/invoices
    - GET /api/invoices/:id
    - PUT /api/invoices/:id
    - GET /api/invoices/:id/pdf (returns PDF file)
    - Add authentication middleware to all routes
    - _Requirements: 3.2, 3.3, 3.4, 3.5_

- [ ] 5. Build expense management backend
  - [x] 5.1 Create expense service layer
    - Implement createExpense
    - Implement getExpenses with date filtering
    - Implement getExpenseById
    - Calculate month-to-date totals
    - Calculate total input GST credit from GST-applicable expenses
    - _Requirements: 4.1, 4.4, 4.5_
  
  - [x] 5.2 Implement mock OCR service
    - Create file upload handler using multer
    - Implement mock extractBillData function returning sample data
    - Return JSON with vendorName, amount, gstAmount, dateGuess
    - Add 1-second simulated delay
    - _Requirements: 4.2, 4.3_
  
  - [x] 5.3 Create expense API endpoints
    - GET /api/expenses (with query params for date filtering)
    - POST /api/expenses
    - GET /api/expenses/:id
    - POST /api/expenses/ocr-upload (file upload endpoint)
    - Add authentication middleware to all routes
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ] 6. Implement analytics and prediction services
  - [x] 6.1 Create analytics service for dashboard data
    - Calculate current month revenue from invoices
    - Calculate current month expenses
    - Calculate net cashflow (revenue - expenses)
    - Generate 6-month historical data for chart
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [x] 6.2 Implement cashflow prediction logic
    - Calculate moving average from last 3-6 months
    - Calculate revenue and expense trends
    - Project next month revenue and expenses
    - Determine confidence level based on data availability
    - Return prediction with disclaimer
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 6.3 Create insights generation function
    - Detect expense increase > 10% vs previous month
    - Calculate approximate input GST credit
    - Generate insight cards with type, title, and message
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [x] 6.4 Create dashboard API endpoint
    - GET /api/dashboard/summary
    - Return current month metrics, chart data, prediction, and insights
    - Add authentication middleware
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ] 7. Implement GST compliance features
  - [x] 7.1 Create GST calculation service
    - Calculate total outward supplies from invoices for date range
    - Calculate total input GST from expenses for date range
    - Calculate net GST payable (outward - input)
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [x] 7.2 Implement GST export functionality
    - Generate CSV format with summary data
    - Generate JSON format with summary data
    - Include date range, outward supplies, input GST, net payable
    - _Requirements: 5.5_
  
  - [x] 7.3 Create GST API endpoints
    - GET /api/gst/summary (with from and to query params)
    - GET /api/gst/export (with format param: csv or json)
    - Add authentication middleware
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 8. Implement credit scoring system
  - [x] 8.1 Create credit score calculation function
    - Analyze last 6 months of cashflow data
    - Calculate average revenue and variance
    - Implement rule-based scoring algorithm (0-100)
    - Determine label (Low/Medium/High) based on score
    - Calculate individual factor scores
    - _Requirements: 7.1, 7.2_
  
  - [x] 8.2 Generate credit recommendations
    - Create recommendation logic based on score and factors
    - Return actionable suggestions for improvement
    - _Requirements: 7.5_
  
  - [x] 8.3 Create credit score API endpoint
    - GET /api/credit/score
    - Return score, label, factors, and recommendations with disclaimer
    - Add authentication middleware
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 9. Set up error handling and validation
  - [x] 9.1 Create standardized error response types
    - Define ErrorResponse interface
    - Define ValidationError interface
    - Create error utility functions
    - _Requirements: 9.5_
  
  - [x] 9.2 Implement global error handling middleware
    - Handle ValidationError (400)
    - Handle UnauthorizedError (401)
    - Handle NotFoundError (404)
    - Handle generic errors (500)
    - Log errors without exposing internal details
    - _Requirements: 9.5_
  
  - [x] 9.3 Add input validation middleware
    - Validate registration input (email format, password strength)
    - Validate invoice input (required fields, numeric values)
    - Validate expense input
    - Return clear validation error messages
    - _Requirements: 9.3_

- [ ] 10. Build frontend authentication UI
  - [x] 10.1 Create auth API client functions
    - Implement register API call
    - Implement login API call
    - Implement getMe API call
    - Create Axios instance with base URL and interceptors
    - _Requirements: 1.1, 1.2_
  
  - [x] 10.2 Create auth context and custom hook
    - Implement useAuth hook with login, register, logout functions
    - Store JWT token in localStorage
    - Provide user state to application
    - Handle token expiration
    - _Requirements: 1.2, 1.4, 1.5_
  
  - [x] 10.3 Build Register page component
    - Create form with business name, email, password, GST number fields
    - Add client-side validation
    - Handle registration submission
    - Display error messages
    - Redirect to dashboard on success
    - _Requirements: 1.1, 1.4_
  
  - [x] 10.4 Build Login page component
    - Create form with email and password fields
    - Add client-side validation
    - Handle login submission
    - Display error messages
    - Redirect to dashboard on success
    - _Requirements: 1.2, 1.3, 1.4_
  
  - [x] 10.5 Create ProtectedRoute component
    - Check authentication status
    - Redirect to login if not authenticated
    - Render protected content if authenticated
    - _Requirements: 1.4, 1.5_

- [ ] 11. Build dashboard UI
  - [x] 11.1 Create dashboard API client functions
    - Implement getDashboardSummary API call
    - Handle loading and error states
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [x] 11.2 Create MetricCard component
    - Display title, value, and optional trend indicator
    - Format currency values in INR
    - Apply color coding for positive/negative values
    - _Requirements: 2.1, 2.2, 2.3, 5.4_
  
  - [x] 11.3 Create CashflowChart component
    - Use Recharts to display 6-month revenue vs expenses
    - Add tooltips with formatted values
    - Include legend and axis labels
    - Make responsive for mobile
    - _Requirements: 2.4_
  
  - [x] 11.4 Create PredictionCard component
    - Display predicted revenue and expenses for next month
    - Show confidence level
    - Include disclaimer text
    - _Requirements: 2.5, 6.3, 6.4_
  
  - [x] 11.5 Create InsightCard component
    - Display insight type icon (warning/info/success)
    - Show title and message
    - Apply appropriate styling based on type
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  
  - [x] 11.6 Build Dashboard page
    - Fetch dashboard summary data on mount
    - Display metric cards for revenue, expenses, net cashflow
    - Render cashflow chart
    - Display prediction card
    - Render insight cards
    - Handle loading and error states
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ] 12. Build invoice management UI
  - [ ] 12.1 Create invoice API client functions
    - Implement getInvoices API call with date filtering
    - Implement getInvoiceById API call
    - Implement createInvoice API call
    - Implement downloadInvoicePDF API call
    - _Requirements: 3.2, 3.3, 3.4, 3.5_
  
  - [ ] 12.2 Create InvoiceTable component
    - Display invoices in sortable table
    - Show invoice number, customer, date, total, status
    - Add row click handler to view details
    - Implement pagination
    - Add date range filter
    - _Requirements: 3.3_
  
  - [ ] 12.3 Create InvoiceLineItems component
    - Display line items in editable table
    - Calculate amounts automatically on input change
    - Add/remove line item rows
    - Show subtotal, GST, and total calculations
    - _Requirements: 3.1_
  
  - [ ] 12.4 Build InvoiceForm component
    - Create form for customer details and invoice date
    - Integrate InvoiceLineItems component
    - Display calculated totals
    - Handle form submission
    - Add validation
    - _Requirements: 3.1, 3.2_
  
  - [ ] 12.5 Build Invoices page
    - Display InvoiceTable component
    - Add "Create Invoice" button opening modal/form
    - Handle invoice creation
    - Refresh list after creation
    - _Requirements: 3.2, 3.3_
  
  - [ ] 12.6 Build InvoiceDetail page
    - Display complete invoice information
    - Show all line items with calculations
    - Add "Download PDF" button
    - Handle PDF download
    - _Requirements: 3.4, 3.5_

- [ ] 13. Build expense management UI
  - [ ] 13.1 Create expense API client functions
    - Implement getExpenses API call with date filtering
    - Implement createExpense API call
    - Implement uploadBillForOCR API call with file upload
    - _Requirements: 4.1, 4.2, 4.4_
  
  - [ ] 13.2 Create ExpenseTable component
    - Display expenses in sortable table
    - Show vendor, category, date, amount, GST amount
    - Add date range filter
    - Display month-to-date totals
    - Display total input GST credit
    - _Requirements: 4.4, 4.5_
  
  - [ ] 13.3 Create ExpenseUpload component
    - Create file upload dropzone
    - Handle file selection
    - Upload file and trigger OCR
    - Display loading state during processing
    - _Requirements: 4.2_
  
  - [ ] 13.4 Create OCRResultForm component
    - Pre-fill form with OCR extracted data
    - Allow editing of all fields
    - Add validation
    - Handle form submission
    - _Requirements: 4.3_
  
  - [ ] 13.5 Build ExpenseForm component
    - Create manual expense entry form
    - Include vendor, date, category, amount, GST fields
    - Add validation
    - Handle form submission
    - _Requirements: 4.1_
  
  - [ ] 13.6 Build Expenses page
    - Display ExpenseTable component
    - Add "Add Expense" button for manual entry
    - Add "Upload Bill" button for OCR flow
    - Handle both expense creation flows
    - Refresh list after creation
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 14. Build GST overview UI
  - [ ] 14.1 Create GST API client functions
    - Implement getGSTSummary API call with date range
    - Implement exportGSTData API call
    - _Requirements: 5.1, 5.5_
  
  - [ ] 14.2 Create GSTSummaryCard component
    - Display outward supplies, input GST, net payable
    - Format values in INR
    - Apply clear visual hierarchy
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [ ] 14.3 Build GSTOverview page
    - Add date range selector
    - Fetch and display GST summary
    - Show summary in GSTSummaryCard components
    - Add export buttons for CSV and JSON
    - Handle export downloads
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 15. Build credit health UI
  - [ ] 15.1 Create credit API client function
    - Implement getCreditScore API call
    - _Requirements: 7.1_
  
  - [ ] 15.2 Build CreditHealth page
    - Fetch credit score data on mount
    - Display large score number (0-100)
    - Show label (Low/Medium/High) with color coding
    - Display individual factor scores
    - Show recommendations list
    - Include disclaimer text
    - Handle loading and error states
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 16. Create layout and navigation
  - [x] 16.1 Create AppLayout component
    - Implement responsive layout with sidebar and main content
    - Add Navbar component
    - Add Sidebar component for desktop
    - Add bottom navigation for mobile
    - _Requirements: 10.1, 10.2_
  
  - [x] 16.2 Create Navbar component
    - Display business name
    - Add user menu with logout option
    - Make responsive
    - _Requirements: 10.3_
  
  - [x] 16.3 Create Sidebar component
    - Add navigation links to all pages
    - Highlight active route
    - Show icons with labels
    - Collapse on mobile
    - _Requirements: 10.3_
  
  - [x] 16.4 Set up React Router
    - Define routes for all pages
    - Wrap protected routes with ProtectedRoute
    - Add route for login and register
    - Implement navigation
    - _Requirements: 1.4, 10.3_

- [ ] 17. Create shared UI components and utilities
  - [x] 17.1 Create utility functions
    - Implement INR currency formatting function
    - Implement date formatting functions
    - Implement form validation helpers
    - _Requirements: 5.4, 10.4_
  
  - [x] 17.2 Create LoadingSpinner component
    - Display centered loading indicator
    - Make reusable across pages
    - _Requirements: 10.5_
  
  - [x] 17.3 Create ErrorBoundary component
    - Catch React rendering errors
    - Display fallback UI
    - Log errors for debugging
    - _Requirements: 9.5_
  
  - [x] 17.4 Configure MUI theme
    - Set primary color (blue)
    - Set secondary color (green)
    - Configure typography (Roboto)
    - Set responsive breakpoints
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [ ] 18. Implement API error handling and interceptors
  - [x] 18.1 Create Axios interceptor for authentication
    - Add Authorization header with JWT token
    - Handle 401 responses by clearing token and redirecting to login
    - _Requirements: 1.5, 9.2_
  
  - [x] 18.2 Create Axios interceptor for error handling
    - Transform API errors to user-friendly messages
    - Handle network errors
    - Display error notifications
    - _Requirements: 9.5_

- [ ] 19. Polish and finalize application
  - [x] 19.1 Add loading states to all data fetching
    - Show spinners during API calls
    - Disable buttons during submission
    - _Requirements: 10.5_
  
  - [x] 19.2 Add error states and user feedback
    - Display error messages for failed operations
    - Show success notifications for completed actions
    - _Requirements: 9.5_
  
  - [x] 19.3 Ensure responsive design across all pages
    - Test on mobile, tablet, and desktop breakpoints
    - Adjust layouts for small screens
    - Ensure touch targets are adequate (44px minimum)
    - _Requirements: 10.1, 10.2_
  
  - [x] 19.4 Add form validation to all forms
    - Validate on client side before submission
    - Display inline error messages
    - Prevent invalid submissions
    - _Requirements: 9.3_

- [ ] 20. Create documentation and setup instructions
  - [x] 20.1 Write comprehensive README.md
    - Document tech stack
    - Provide setup instructions
    - List sample credentials (demo@msme.com / Demo@123)
    - Describe main features
    - Add notes on AI/ML implementation and future improvements
    - Include screenshots or demo video link
    - _Requirements: All_
  
  - [x] 20.2 Document environment variables
    - Update .env.example with all required variables
    - Add comments explaining each variable
    - _Requirements: 9.4_
  
  - [x] 20.3 Create development setup script
    - Add npm scripts for easy development
    - Document database setup steps
    - Include seed data instructions
    - _Requirements: 9.4_
