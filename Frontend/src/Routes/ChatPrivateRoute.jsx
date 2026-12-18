import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Chat is shared by patients and doctors. Allow either a valid user session
 * or a doctor session to open a consultation room.
 */
const ChatPrivateRoute = ({ children }) => {
  const isUserLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const isDoctorLoggedIn = Boolean(localStorage.getItem('doctorToken'));

  return isUserLoggedIn || isDoctorLoggedIn ? children : <Navigate to="/login" replace />;
};

export default ChatPrivateRoute;
