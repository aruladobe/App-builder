/* 
* <license header>
*/

import React from 'react'
import { Heading, View, Content, Divider, Text } from '@adobe/react-spectrum'

export const About = () => (
  <View width="100%" padding="size-400">
    <Heading level={1} marginBottom="size-300">About ArulCars Capstone Application</Heading>
    
    <Content marginBottom="size-400">
      <Text>
        A complete capstone application built with Adobe App Builder, featuring user authentication,
        session management, and Adobe I/O Runtime actions integration.
      </Text>
    </Content>

    <Divider size="M" marginBottom="size-300" />

    {/* Application Features Section */}
    <Heading level={2} marginTop="size-400" marginBottom="size-200">✨ Key Features</Heading>
    <Content marginBottom="size-400">
      <ul style={{ lineHeight: '1.8', paddingLeft: '20px' }}>
        <li><strong>User Authentication:</strong> Secure signup and login with session management</li>
        <li><strong>User Management:</strong> Admin-level user control and role management</li>
        <li><strong>Modern UI/UX:</strong> Responsive design with React Spectrum components</li>
        <li><strong>Adobe I/O Runtime:</strong> Serverless backend actions for business logic</li>
        <li><strong>Session Persistence:</strong> localStorage integration for seamless user experience</li>
        <li><strong>Role-Based Access:</strong> Admin and user role differentiation</li>
      </ul>
    </Content>

    <Divider size="M" marginBottom="size-300" />

    {/* Tech Stack Section */}
    <Heading level={2} marginTop="size-400" marginBottom="size-200">🛠️ Technology Stack</Heading>
    <Content marginBottom="size-400">
      <ul style={{ lineHeight: '1.8', paddingLeft: '20px' }}>
        <li><strong>Frontend Framework:</strong> React with functional components and hooks</li>
        <li><strong>UI Library:</strong> Adobe React Spectrum</li>
        <li><strong>Backend:</strong> Adobe I/O Runtime Actions (Node.js serverless)</li>
        <li><strong>Storage:</strong> localStorage for client-side persistence</li>
        <li><strong>Routing:</strong> React Router for single-page navigation</li>
        <li><strong>Build System:</strong> Adobe App Builder CLI and Webpack</li>
      </ul>
    </Content>

    <Divider size="M" marginBottom="size-300" />

    {/* App Builder Information */}
    <Heading level={2} marginTop="size-400" marginBottom="size-200">📚 Adobe App Builder Resources</Heading>
    <Content marginBottom="size-400">
      <Text marginBottom="size-200">
        This application is built on Adobe App Builder, a complete framework for building cloud-native
        Adobe extensions and applications. Learn more about the platform:
      </Text>
      <ul style={{ listStyle: 'none', lineHeight: '2', paddingLeft: '0' }}>
        <li>
          📖 <a 
            href='https://developer.adobe.com/app-builder/docs/' 
            target='_blank' 
            rel='noopener noreferrer'
            style={{ color: '#1473e6', textDecoration: 'none', fontWeight: '500' }}
          >
            Adobe App Builder Documentation
          </a>
        </li>
        <li>
          ⚡ <a 
            href='https://developer.adobe.com/runtime/docs/' 
            target='_blank' 
            rel='noopener noreferrer'
            style={{ color: '#1473e6', textDecoration: 'none', fontWeight: '500' }}
          >
            Adobe I/O Runtime
          </a>
        </li>
        <li>
          🎨 <a 
            href='https://react-spectrum.adobe.com/react-spectrum/index.html' 
            target='_blank' 
            rel='noopener noreferrer'
            style={{ color: '#1473e6', textDecoration: 'none', fontWeight: '500' }}
          >
            React Spectrum Design System
          </a>
        </li>
        <li>
          🔧 <a 
            href='https://github.com/adobe/aio-sdk' 
            target='_blank' 
            rel='noopener noreferrer'
            style={{ color: '#1473e6', textDecoration: 'none', fontWeight: '500' }}
          >
            Adobe I/O SDK
          </a>
        </li>
        <li>
          💻 <a 
            href='https://github.com/adobe/aio-cli' 
            target='_blank' 
            rel='noopener noreferrer'
            style={{ color: '#1473e6', textDecoration: 'none', fontWeight: '500' }}
          >
            Adobe I/O CLI
          </a>
        </li>
      </ul>
    </Content>

    <Divider size="M" marginBottom="size-300" />

    {/* Project Information */}
    <Heading level={2} marginTop="size-400" marginBottom="size-200">📊 Project Details</Heading>
    <Content marginBottom="size-400">
      <ul style={{ lineHeight: '1.8', paddingLeft: '20px' }}>
        <li><strong>Application Name:</strong> ArulCars Capstone</li>
        <li><strong>Version:</strong> 1.0.0</li>
        <li><strong>Framework:</strong> Adobe App Builder</li>
        <li><strong>Architecture:</strong> Serverless, Single Page Application (SPA)</li>
        <li><strong>Deployment:</strong> Adobe Experience Cloud CDN + I/O Runtime</li>
        <li><strong>License:</strong> Apache-2.0</li>
      </ul>
    </Content>

    <Divider size="M" marginBottom="size-300" />

    {/* Support Section */}
    <Heading level={2} marginTop="size-400" marginBottom="size-200">💡 Support & Learning</Heading>
    <Content>
      <Text marginBottom="size-200">
        For help with Adobe App Builder or to learn more about building cloud-native applications:
      </Text>
      <ul style={{ listStyle: 'none', lineHeight: '2', paddingLeft: '0' }}>
        <li>
          🌐 <a 
            href='https://developer.adobe.com/' 
            target='_blank' 
            rel='noopener noreferrer'
            style={{ color: '#1473e6', textDecoration: 'none', fontWeight: '500' }}
          >
            Adobe Developer Portal
          </a>
        </li>
        <li>
          📺 <a 
            href='https://www.youtube.com/channel/UCDtYqOjS9Eq9gacLcbMwhhQ' 
            target='_blank' 
            rel='noopener noreferrer'
            style={{ color: '#1473e6', textDecoration: 'none', fontWeight: '500' }}
          >
            Adobe Developers YouTube Channel
          </a>
        </li>
        <li>
          💬 <a 
            href='https://discord.gg/adobe' 
            target='_blank' 
            rel='noopener noreferrer'
            style={{ color: '#1473e6', textDecoration: 'none', fontWeight: '500' }}
          >
            Adobe Developer Discord Community
          </a>
        </li>
      </ul>
    </Content>

    <Divider size="M" marginTop="size-500" marginBottom="size-300" />

    <Content marginTop="size-400">
      <Text>
        <em>Built with ❤️ for Adobe App Builder Capstone Project</em>
      </Text>
    </Content>
  </View>
)
