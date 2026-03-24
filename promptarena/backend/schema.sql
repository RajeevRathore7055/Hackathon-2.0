-- PromptArena MySQL Schema

CREATE DATABASE IF NOT EXISTS promptarena;
USE promptarena;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS problems (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category ENUM('legal', 'code', 'analysis', 'pitch') NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard') NOT NULL,
    document_text TEXT NOT NULL,
    must_contain JSON,
    must_not JSON,
    bonus_keywords JSON,
    min_words INT DEFAULT 20,
    max_words INT DEFAULT 500,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    problem_id INT NOT NULL,
    prompt_text TEXT NOT NULL,
    universal_score FLOAT DEFAULT 0,
    nlp_score FLOAT DEFAULT 0,
    custom_score FLOAT DEFAULT 0,
    efficiency_bonus FLOAT DEFAULT 0,
    final_score FLOAT DEFAULT 0,
    gemini_output TEXT,
    rank_position INT,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (problem_id) REFERENCES problems(id),
    UNIQUE KEY unique_submission (user_id, problem_id)
);

-- Seed problems
INSERT INTO problems (title, category, difficulty, document_text, must_contain, must_not, bonus_keywords, min_words, max_words) VALUES
(
    'Legal Document Summary',
    'legal',
    'medium',
    'This Non-Disclosure Agreement (NDA) is entered into as of January 1, 2025, between TechCorp Inc. ("Disclosing Party") and StartupXYZ ("Receiving Party"). The Receiving Party agrees to maintain strict confidentiality of all proprietary information shared. Term: 2 years. Obligations include: not disclosing to third parties, using information only for evaluation purposes. Breach consequences: immediate termination and legal action. Liability cap: $50,000.',
    '["liability", "term", "obligations"]',
    '["hereinafter", "whereas", "legalese"]',
    '["confidentiality", "breach", "termination", "startup"]',
    20, 400
),
(
    'Coffee Shop HTML Page',
    'code',
    'easy',
    'Create a simple HTML page for "Brew & Bloom", a cozy coffee shop in downtown. They serve espresso, lattes, cappuccinos, cold brews, and pastries. Opening hours: Mon-Fri 7am-8pm, Sat-Sun 8am-6pm. Address: 42 Oak Street. Phone: 555-BREW.',
    '["html", "coffee", "menu"]',
    '["javascript framework", "react", "vue"]',
    '["responsive", "semantic", "accessibility", "css"]',
    15, 300
),
(
    'Tax Optimization Analysis',
    'analysis',
    'hard',
    'A freelance software developer earned $120,000 in 2024. They have home office (300 sq ft of 1200 sq ft home, rent $2000/month), internet ($80/month), equipment ($3000 laptop, $500 monitor), professional development ($1200 in courses), and health insurance premiums ($4800/year). Analyze tax optimization strategies.',
    '["deduction", "expense", "tax"]',
    '["illegal", "evasion", "fraud"]',
    '["home office", "depreciation", "self-employed", "schedule C"]',
    25, 450
),
(
    'Startup Pitch Generator',
    'pitch',
    'medium',
    'EcoTrack is an app that helps individuals track their carbon footprint in real-time by connecting to their bank transactions, utility bills, and travel data. Target market: environmentally conscious millennials aged 25-40. Current traction: 500 beta users, 4.2 app store rating. Seeking $500K seed funding.',
    '["problem", "solution", "market"]',
    '["jargon", "buzzword", "synergy"]',
    '["traction", "funding", "revenue", "growth", "impact"]',
    20, 400
);
