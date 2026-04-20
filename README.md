# Traffic Accident Data Analysis

This project provides a simple, structured approach to analyzing traffic accident data using Python. It demonstrates loading data safely, analyzing by subsets (such as weather conditions and time of day), and generating clean data visualizations.

## Prerequisites

- **Python 3.10+**: Ensure Python is installed on your system.
- Dependencies: Listed in `requirements.txt`.

## Getting Started

1. **Install Python**: If Python is not installed, install it from the Microsoft Store or [python.org](https://www.python.org/). Make sure to check the box to add Python to your system PATH during installation.
2. **Create a Virtual Environment**:
   ```bash
   python -m venv venv
   ```
3. **Activate the Environment**:
   - On Windows: `.\venv\Scripts\activate`
4. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
5. **Run the Project**:
   ```bash
   python main.py
   ```

The script will automatically generate a mock dataset (`traffic_data.csv`) if one isn't provided. Next, it will calculate essential statistics and organize the generated visualizations inside an `output/` folder.
