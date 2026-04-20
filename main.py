import os
from src.data_loader import load_data, generate_mock_data
from src.analyzer import analyze_accidents_by_weather, analyze_accidents_by_hour, calculate_severity_stats
from src.visualizer import plot_accidents_by_weather, plot_accidents_by_hour

def main():
    print("--- Traffic Accident Data Analysis ---")
    data_file = "traffic_data.csv"
    
    # Check if data exists, generate mock data if it doesn't
    if not os.path.exists(data_file):
        print(f"Data file '{data_file}' not found. Generating mock dataset...")
        df = generate_mock_data(data_file)
    else:
        df = load_data(data_file)
        
    if df is None:
        print("Failed to start analysis because data could not be loaded.")
        return

    print("\n--- Performing Analysis ---")
    # 1. Analyze by weather
    weather_stats = analyze_accidents_by_weather(df)
    print("\nAccidents by Weather:")
    print(weather_stats.to_string(index=False))

    # 2. Analyze by hour
    hour_stats = analyze_accidents_by_hour(df)
    print("\nAccidents by Hour:")
    print(hour_stats.to_string(index=False))
    
    # 3. Analyze severity
    severity_stats = calculate_severity_stats(df)
    print("\nAccident Severity Breakdown:")
    print(severity_stats.to_string(index=False))

    print("\n--- Generating Visualizations ---")
    plot_accidents_by_weather(weather_stats)
    plot_accidents_by_hour(hour_stats)
    
    print("\nAnalysis complete! Check the 'output' directory for the generated plots.")

if __name__ == "__main__":
    main()



