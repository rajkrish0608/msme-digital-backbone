import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './styles/theme';
import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/Common/ProtectedRoute';
import AppLayout from './components/Layout/AppLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Invoices from './pages/Invoices';
import Expenses from './pages/Expenses';
import GSTOverview from './pages/GSTOverview';
import CreditHealth from './pages/CreditHealth';
import Factoring from './pages/Factoring';
import Compliance from './pages/Compliance';
import GSTFiling from './pages/GSTFiling';
import Ledger from './pages/Ledger';
import Payments from './pages/Payments';

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
                <AuthProvider>
                    <Routes>
                        {/* Public routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Protected routes */}
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <Dashboard />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/invoices"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <Invoices />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/expenses"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <Expenses />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/gst"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <GSTOverview />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/credit"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <CreditHealth />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/factoring"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <Factoring />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/compliance"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <Compliance />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/gst-filing"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <GSTFiling />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/ledger"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <Ledger />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/payments"
                            element={
                                <ProtectedRoute>
                                    <AppLayout>
                                        <Payments />
                                    </AppLayout>
                                </ProtectedRoute>
                            }
                        />

                        {/* Default redirect */}
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </AuthProvider>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;
