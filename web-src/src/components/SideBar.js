/* 
* <license header>
*/

import React from 'react'
import { NavLink } from 'react-router-dom'

function SideBar ({ user }) {
    return (
        <ul className="SideNav">
            <li className="SideNav-item">
                <NavLink
                    className={({ isActive }) => `SideNav-itemLink ${isActive ? 'is-selected' : ''}`}
                    aria-current="page"
                    end
                    to="/"
                >
                    <span className="nav-icon">🏠</span>
                    <span className="nav-text">Home</span>
                </NavLink>
            </li>
            {user && user.isAdmin && (
                <li className="SideNav-item">
                    <NavLink
                        className={({ isActive }) => `SideNav-itemLink ${isActive ? 'is-selected' : ''}`}
                        aria-current="page"
                        to="/user-management"
                    >
                        <span className="nav-icon">👥</span>
                        <span className="nav-text">User Management</span>
                    </NavLink>
                </li>
            )}
            {user && user.isAdmin && (
                <li className="SideNav-item">
                    <NavLink
                        className={({ isActive }) => `SideNav-itemLink ${isActive ? 'is-selected' : ''}`}
                        aria-current="page"
                        to="/event-playground"
                    >
                        <span className="nav-icon">🎮</span>
                        <span className="nav-text">App Builder Event</span>
                    </NavLink>
                </li>
            )}
            <li className="SideNav-item">
                <NavLink
                    className={({ isActive }) => `SideNav-itemLink ${isActive ? 'is-selected' : ''}`}
                    aria-current="page"
                    to="/about"
                >
                    <span className="nav-icon">📋</span>
                    <span className="nav-text">About Capstone</span>
                </NavLink>
            </li>
        </ul>
    )
}

export default SideBar
