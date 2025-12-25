# LokalGo: Local Food Delivery Platform

## Overview

**LokalGo** is a comprehensive, multi-faceted food delivery platform designed to connect local communities. It serves as a digital marketplace that brings together food vendors, customers, and delivery riders in a seamless ecosystem.

The application is built with a modern technology stack, including Next.js, Firebase, and Genkit for AI-powered features, making it a robust and scalable solution for a real-world business scenario.

---

## Key Roles & Functionality

The platform is built around three core user roles, each with its own dedicated dashboard and set of features:

### 1. Customers
- **Discover & Order:** Customers can sign up, browse a list of registered local food vendors, view their menus, and add products to a shopping cart.
- **Seamless Checkout:** A secure and straightforward checkout process allows customers to place orders directly through the app. The cart supports quantity updates, item removal, and subtotal calculation.
- **Dashboard:** Customers have a personal dashboard to view their complete order history and manage their profile information.

### 2. Vendors
- **Storefront Management:** Vendors can register their business, create, and manage their own digital storefront. This includes adding, editing, and deleting product listings with custom image uploads.
- **Order Fulfillment:** A dedicated orders page allows vendors to see incoming orders in real-time and update their status (e.g., "New," "In Progress," "Ready for Pickup," "Completed").
- **Business Insights Dashboard:** Vendors get a powerful dashboard that displays key metrics calculated from real-time data, such as total revenue, total sales, and the number of active orders.
- **AI-Powered Review Analysis:** An innovative feature allows vendors to use AI to analyze customer reviews. This provides an automated summary, highlights positive feedback, and identifies actionable areas for improvement to help vendors grow their business.

### 3. Riders
- **Delivery Management:** Riders can sign up and get access to their own dashboard to view available orders that are ready for pickup.
- **Delivery History:** Riders can view a history of their completed deliveries.
- **Future Scope:** The platform is structured to easily expand rider functionality, such as real-time location tracking and earnings reports.

---

## Technical Architecture

LokalGo is built on a modern, robust, and scalable technology stack:

- **Framework:** **Next.js 15** using the App Router for a fast, server-rendered application.
- **Language:** **TypeScript** for type safety, maintainability, and an improved developer experience.
- **Backend & Database:** **Firebase** is used for the backend-as-a-service:
  - **Firestore:** A flexible, scalable NoSQL database for storing all application data, including user profiles, products, and orders.
  - **Firebase Authentication:** Manages user sign-up and login for all three roles (customers, vendors, and riders) using email and password.
  - **Firestore Security Rules:** A detailed ruleset is in place to protect data, ensuring users can only access and modify data they own.
- **UI/UX:**
  - **ShadCN UI:** Provides a library of beautifully designed, accessible, and composable React components.
  - **Tailwind CSS:** Used for all styling, enabling a responsive and modern design that works across all screen sizes.
- **Generative AI:**
  - **Genkit & Google AI:** Powers the "Review Insights" feature, using a Large Language Model to process natural language from customer reviews and generate structured, helpful feedback for vendors.
