# Experiment 05: Form Validation & Error Handling in React

## 1. Experiment Number and Title
**Experiment 05:** Form Validation & Error Handling in React

## 2. Aim
To create Registration and Login forms in React with client-side validation for required fields, email format, 10-digit phone numbers, password strength, confirm-password matching, inline error display, and success feedback.

## 3. Software Requirements
- Node.js v20+ (tested on Node v24.16.0)
- React (`^18.3.1`), React DOM (`^18.3.1`)
- Vite (`^6.2.0`), `@vitejs/plugin-react` (`^4.3.4`)

## 4. Algorithm
1. Create a React application with tab switching between a **Registration Form** and a **Login Form**.
2. Define validation regular expressions for email (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`), 10-digit phone (`/^[0-9]{10}$/`), and password strength (`>= 8` chars, 1 uppercase letter, 1 digit).
3. On form submission (`onSubmit`), prevent default page reload (`e.preventDefault()`) and invoke `validateRegister()` or `validateLogin()`.
4. Collect field-level error messages in an `errors` object; if non-empty, update error state and render red borders + inline error text per field.
5. Clear each field's error as soon as the user modifies that input.
6. When all validations pass, clear errors and render a green success banner confirming submission.

## 5. Program
- Main React validation component: [src/App.jsx](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_05_Form_Validation_Error_Handling/src/App.jsx)
- Form styling: [src/index.css](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_05_Form_Validation_Error_Handling/src/index.css)

### Independent Execution Steps
```bash
cd WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_05_Form_Validation_Error_Handling
npm install
npm run dev
```
Open `http://localhost:5185` in the browser.

## 6. Sample Input
- **Invalid Test (Empty Submit):** Click **Validate & Register** with blank fields.
- **Valid Test:**
  - Full Name: `Arjun Kumar`
  - Email: `arjun.kumar@example.com`
  - Phone: `9876543210`
  - Blood Group: `O+`
  - Password / Confirm Password: `DonorPass123`

## 7. Sample Output
- Invalid submission displays `"Please fix 6 validation error(s) below."` along with inline field errors (`Full name is required.`, `Email address is required.`, etc.).
- Valid submission displays `"Registration validated! Donor "Arjun Kumar" (O+) is ready to register."`
- Validation error screenshot: [output/validation_errors.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_05_Form_Validation_Error_Handling/output/validation_errors.png)
- Validation success screenshot: [output/validation_success.png](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_05_Form_Validation_Error_Handling/output/validation_success.png)
- Terminal log: [output/terminal_output.txt](file:///c:/Users/velan/OneDrive/Desktop/BloodConnect%20web/WEB_PROGRAMMING_LAB_EXPERIMENTS/Experiment_05_Form_Validation_Error_Handling/output/terminal_output.txt)

## 8. Result
React Registration and Login forms with required-field, email, phone, and password validation, inline error handling, and success feedback were implemented and verified.
