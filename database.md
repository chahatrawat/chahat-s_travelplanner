# Voyara — Database Design Document

**Project:** Voyara – AI-Powered Travel Itinerary Planner
**Prepared for:** GTU Diploma — Information Technology

---

## 1. Overview

Voyara's current build is fully client-side: it calls the Claude API directly from the browser and keeps only two small pieces of state in the browser's `localStorage` (theme preference and a capped list of saved trips). There is no server-side database in the present version.

This document records that current client-side data model **and** a proposed relational database schema for the production/backend version of Voyara — i.e. the version that would add user accounts and cross-device trip history, as described in the Future Scope section of `requirement.md`.

---

## 2. Current Client-Side Storage (Implemented Today)

Data is stored in the browser via the Web Storage API (`localStorage`), scoped to the user's device/browser only.

| Key | Type | Description |
|---|---|---|
| `voyara_theme` | string (`"light"` \| `"dark"`) | The user's last-selected colour theme. |
| `voyara_saved` | JSON array (max 20 items) | Most recently saved itineraries. Each item: `{ title: string, html: string, date: string }`. `html` is the rendered itinerary markup captured at the time the user clicked "Save Trip". |

**Limitation:** this data does not sync across browsers/devices and is lost if the user clears site data. This is the motivation for the proposed relational schema below.

---

## 3. Proposed Relational Database Schema (Backend Version)

### 3.1 Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ TRIPS : creates
    TRIPS ||--o{ TRIP_INTERESTS : has
    INTERESTS ||--o{ TRIP_INTERESTS : tagged_in
    TRIPS ||--o{ ITINERARY_DAYS : contains
    ITINERARY_DAYS ||--o{ ACTIVITIES : contains
    TRIPS ||--|| BUDGET_BREAKDOWN : has
    TRIPS ||--o{ PACKING_ITEMS : has
    TRIPS ||--o{ TRIP_TIPS : has

    USERS {
        int user_id PK
        varchar name
        varchar email
        datetime created_at
    }
    TRIPS {
        int trip_id PK
        int user_id FK
        varchar title
        varchar destination
        date travel_date
        int duration_days
        decimal budget
        varchar accommodation_type
        varchar transport_style
        text summary
        boolean is_saved
        datetime created_at
    }
    INTERESTS {
        int interest_id PK
        varchar name
    }
    TRIP_INTERESTS {
        int trip_id FK
        int interest_id FK
    }
    ITINERARY_DAYS {
        int day_id PK
        int trip_id FK
        int day_number
        varchar theme
    }
    ACTIVITIES {
        int activity_id PK
        int day_id FK
        varchar time_slot
        varchar name
        text description
        varchar type
        int sort_order
    }
    BUDGET_BREAKDOWN {
        int budget_id PK
        int trip_id FK
        decimal accommodation_cost
        decimal food_cost
        decimal transport_cost
        decimal activities_cost
        decimal total_cost
    }
    PACKING_ITEMS {
        int item_id PK
        int trip_id FK
        varchar item_text
    }
    TRIP_TIPS {
        int tip_id PK
        int trip_id FK
        varchar tip_text
    }
```

### 3.2 Table Definitions

#### `users`
| Column | Type | Constraints | Description |
|---|---|---|---|
| user_id | INT | PK, AUTO_INCREMENT | Unique user identifier |
| name | VARCHAR(120) | NOT NULL | Traveller's display name |
| email | VARCHAR(180) | UNIQUE, NULL | Optional, used for account/sync |
| password_hash | VARCHAR(255) | NULL | For future authentication (hashed, never plaintext) |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Account creation time |

#### `trips`
| Column | Type | Constraints | Description |
|---|---|---|---|
| trip_id | INT | PK, AUTO_INCREMENT | Unique trip identifier |
| user_id | INT | FK → users.user_id, NULL | NULL for anonymous/guest-generated trips |
| title | VARCHAR(200) | NOT NULL | AI-generated trip title |
| destination | VARCHAR(150) | NOT NULL | Destination entered by the user |
| travel_date | DATE | NULL | Planned start date |
| duration_days | INT | NOT NULL | Number of days |
| budget | DECIMAL(12,2) | NULL | Total budget entered by the user |
| accommodation_type | VARCHAR(40) | NOT NULL | Budget / Standard / Luxury |
| transport_style | VARCHAR(40) | NOT NULL | Public Transport / Private Cab / Self-Drive |
| summary | TEXT | NULL | AI-generated one-line trip summary |
| is_saved | BOOLEAN | DEFAULT FALSE | Whether the user explicitly saved this trip |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Generation timestamp |

#### `interests` (lookup table)
| Column | Type | Constraints | Description |
|---|---|---|---|
| interest_id | INT | PK, AUTO_INCREMENT | Unique interest identifier |
| name | VARCHAR(60) | NOT NULL, UNIQUE | e.g. "Food & Cuisine", "Adventure Sports", "History & Culture", "Photography", "Nature & Wildlife", "Shopping", "Nightlife", "Wellness & Spa", "Art & Museums", "Religious Sites" |

#### `trip_interests` (junction table — many-to-many)
| Column | Type | Constraints | Description |
|---|---|---|---|
| trip_id | INT | FK → trips.trip_id | |
| interest_id | INT | FK → interests.interest_id | |
| | | PK (trip_id, interest_id) | Composite primary key |

#### `itinerary_days`
| Column | Type | Constraints | Description |
|---|---|---|---|
| day_id | INT | PK, AUTO_INCREMENT | Unique day identifier |
| trip_id | INT | FK → trips.trip_id, NOT NULL | Parent trip |
| day_number | INT | NOT NULL | 1, 2, 3 … |
| theme | VARCHAR(120) | NULL | e.g. "Culture & Heritage" |

#### `activities`
| Column | Type | Constraints | Description |
|---|---|---|---|
| activity_id | INT | PK, AUTO_INCREMENT | Unique activity identifier |
| day_id | INT | FK → itinerary_days.day_id, NOT NULL | Parent day |
| time_slot | VARCHAR(20) | NULL | e.g. "09:00 AM" |
| name | VARCHAR(180) | NOT NULL | Activity name |
| description | TEXT | NULL | Activity description |
| type | ENUM('visit','food','hotel','transport','tip') | NOT NULL | Activity category |
| sort_order | INT | DEFAULT 0 | Display order within the day |

#### `budget_breakdown`
| Column | Type | Constraints | Description |
|---|---|---|---|
| budget_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| trip_id | INT | FK → trips.trip_id, UNIQUE, NOT NULL | One breakdown per trip |
| accommodation_cost | DECIMAL(12,2) | NULL | |
| food_cost | DECIMAL(12,2) | NULL | |
| transport_cost | DECIMAL(12,2) | NULL | |
| activities_cost | DECIMAL(12,2) | NULL | |
| total_cost | DECIMAL(12,2) | NULL | |

#### `packing_items`
| Column | Type | Constraints | Description |
|---|---|---|---|
| item_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| trip_id | INT | FK → trips.trip_id, NOT NULL | Parent trip |
| item_text | VARCHAR(150) | NOT NULL | e.g. "Comfortable walking shoes" |

#### `trip_tips`
| Column | Type | Constraints | Description |
|---|---|---|---|
| tip_id | INT | PK, AUTO_INCREMENT | Unique identifier |
| trip_id | INT | FK → trips.trip_id, NOT NULL | Parent trip |
| tip_text | VARCHAR(255) | NOT NULL | e.g. "Carry cash for local markets" |

### 3.3 Relationship Summary
- One **user** can create many **trips** (1 : N); guest trips have `user_id = NULL`.
- One **trip** has many **interests**, and one **interest** can belong to many trips (M : N via `trip_interests`).
- One **trip** has many **itinerary_days** (1 : N), and one **day** has many **activities** (1 : N).
- One **trip** has exactly one **budget_breakdown** (1 : 1).
- One **trip** has many **packing_items** and many **trip_tips** (1 : N each).

### 3.4 Sample SQL (MySQL dialect)

```sql
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE,
  password_hash VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trips (
  trip_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  title VARCHAR(200) NOT NULL,
  destination VARCHAR(150) NOT NULL,
  travel_date DATE,
  duration_days INT NOT NULL,
  budget DECIMAL(12,2),
  accommodation_type VARCHAR(40) NOT NULL,
  transport_style VARCHAR(40) NOT NULL,
  summary TEXT,
  is_saved BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

CREATE TABLE interests (
  interest_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE trip_interests (
  trip_id INT NOT NULL,
  interest_id INT NOT NULL,
  PRIMARY KEY (trip_id, interest_id),
  FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE,
  FOREIGN KEY (interest_id) REFERENCES interests(interest_id) ON DELETE CASCADE
);

CREATE TABLE itinerary_days (
  day_id INT AUTO_INCREMENT PRIMARY KEY,
  trip_id INT NOT NULL,
  day_number INT NOT NULL,
  theme VARCHAR(120),
  FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE
);

CREATE TABLE activities (
  activity_id INT AUTO_INCREMENT PRIMARY KEY,
  day_id INT NOT NULL,
  time_slot VARCHAR(20),
  name VARCHAR(180) NOT NULL,
  description TEXT,
  type ENUM('visit','food','hotel','transport','tip') NOT NULL,
  sort_order INT DEFAULT 0,
  FOREIGN KEY (day_id) REFERENCES itinerary_days(day_id) ON DELETE CASCADE
);

CREATE TABLE budget_breakdown (
  budget_id INT AUTO_INCREMENT PRIMARY KEY,
  trip_id INT NOT NULL UNIQUE,
  accommodation_cost DECIMAL(12,2),
  food_cost DECIMAL(12,2),
  transport_cost DECIMAL(12,2),
  activities_cost DECIMAL(12,2),
  total_cost DECIMAL(12,2),
  FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE
);

CREATE TABLE packing_items (
  item_id INT AUTO_INCREMENT PRIMARY KEY,
  trip_id INT NOT NULL,
  item_text VARCHAR(150) NOT NULL,
  FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE
);

CREATE TABLE trip_tips (
  tip_id INT AUTO_INCREMENT PRIMARY KEY,
  trip_id INT NOT NULL,
  tip_text VARCHAR(255) NOT NULL,
  FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE
);
```

### 3.5 Seed Data — `interests` lookup table
```sql
INSERT INTO interests (name) VALUES
('Food & Cuisine'), ('Adventure Sports'), ('History & Culture'), ('Photography'),
('Nature & Wildlife'), ('Shopping'), ('Nightlife'), ('Wellness & Spa'),
('Art & Museums'), ('Religious Sites');
```

---

## 4. Migration Note
When moving from the current `localStorage`-only model to this schema, each entry in `voyara_saved` can be migrated by mapping its `title` to `trips.title`, setting `is_saved = TRUE`, and parsing the stored `html` back into structured `itinerary_days` / `activities` rows (or, more simply, re-generating structured data going forward and treating older saved entries as read-only archive records).
