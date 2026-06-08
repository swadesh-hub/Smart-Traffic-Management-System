# 🤝 Contributing to Smart Traffic Monitoring System

We welcome contributions to this project! To maintain high code quality and smooth collaboration, please follow these guidelines.

---

## 🛠️ Development Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Swayam7Garg/smart-traffic-monitoring.git
   cd smart-traffic-monitoring
   ```
2. **Set up a virtual environment:**
   ```bash
   python -m venv venv
   source venv/Scripts/activate  # On Windows: venv\Scripts\activate
   ```
3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

---

## 🎨 Coding Standards & Guidelines

To satisfy evaluation rubric criteria for **Code Quality & Technical Implementation**, we adhere strictly to the following standards:

### 1. Python Style (PEP 8)
- We follow PEP 8 standards for formatting.
- Maximum line length is **100 characters**.
- Use descriptive variable names (`lane_density`, `emergency_cooldown`) rather than abbreviations (`ld`, `ec`).
- Run code through **Black** and **isort** before committing.

### 2. Modularity & Maintainability
- Keep files focused on a single responsibility:
  - Detection -> `src/vehicle_detector.py`
  - Control Logic -> `src/signal_controller.py`
  - Analytics -> `src/traffic_analyzer.py`
- Avoid global states. Use configuration dictionaries passed via parameters.
- Document classes and functions with docstrings stating arguments, return types, and exceptions.

### 3. Error Handling & Robustness
- Never write bare `except:` clauses. Always catch specific exceptions (e.g. `FileNotFoundError`, `ValueError`, `cv2.error`).
- Use logger modules (`logging.getLogger(__name__)`) instead of bare `print` statements for warning/error visibility.

---

## 🧪 Testing Guidelines

- Every new feature must be accompanied by unit tests in the `tests/` directory.
- All tests must run successfully before any PR merge:
  ```bash
  python tests/test_detector.py
  python tests/test_analyzer.py
  python tests/test_controller.py
  ```

---

## 🚀 Git Flow & Commit Guidelines

1. Create a branch from `develop`:
   ```bash
   git checkout develop
   git checkout -b feature/your-feature-name
   ```
2. Write meaningful, descriptive commit messages matching [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat(analysis): add CO2 calculation metrics`
   - `fix(detector): correct confidence filter type-check`
3. Push to your fork and submit a Pull Request to the `develop` branch of the main repository.
