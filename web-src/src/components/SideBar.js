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
            <li className="SideNav-item">
                <NavLink
                    className={({ isActive }) => `SideNav-itemLink ${isActive ? 'is-selected' : ''}`}
                    aria-current="page"
                    to="/actions"
                >
                    <span className="nav-icon">⚡</span>
                    <span className="nav-text">Your App Actions</span>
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
            <li className="SideNav-item">
                <NavLink
                    className={({ isActive }) => `SideNav-itemLink ${isActive ? 'is-selected' : ''}`}
                    aria-current="page"
                    to="/about"
                >
                    <span className="nav-icon">ℹ️</span>
                    <span className="nav-text">About App Builder</span>
                </NavLink>
            </li>
        </ul>
    )
}

export default SideBar
