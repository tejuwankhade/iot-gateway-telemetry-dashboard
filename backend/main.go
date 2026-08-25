package main

import (
	"encoding/json"
	"math/rand"
	"net/http"
	"sync"
	"time"
)

type TelemetryData struct {
	GatewayID   string    `json:"gateway_id"`
	Temperature float64   `json:"temperature"`
	Humidity    float64   `json:"humidity"`
	Status      string    `json:"status"`
	Timestamp   time.Time `json:"timestamp"`
}

var (
	ringBuffer []TelemetryData
	bufferSize = 30
	mu         sync.Mutex
	gateways   = []string{"gateway-01", "gateway-02", "gateway-03"}
)

func generateTelemetry() {
	ticker := time.NewTicker(2 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		mu.Lock()
		for _, gw := range gateways {
			status := "ONLINE"
			if rand.Float32() < 0.1 { // 10% chance to be OFFLINE
				status = "OFFLINE"
			}

			data := TelemetryData{
				GatewayID:   gw,
				Temperature: float64(int((20.0+rand.Float64()*15.0)*10)) / 10.0, // 20.0 - 35.0 °C
				Humidity:    float64(int((40.0+rand.Float64()*40.0)*10)) / 10.0, // 40.0 - 80.0 %
				Status:      status,
				Timestamp:   time.Now().UTC(),
			}

			ringBuffer = append(ringBuffer, data)
			if len(ringBuffer) > bufferSize {
				ringBuffer = ringBuffer[len(ringBuffer)-bufferSize:]
			}
		}
		mu.Unlock()
	}
}

func enableCORS(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}

		next(w, r)
	}
}

func getTelemetryHandler(w http.ResponseWriter, r *http.Request) {
	mu.Lock()
	defer mu.Unlock()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(ringBuffer)
}

func main() {
	rand.Seed(time.Now().UnixNano())

	// Background Goroutine for data generation
	go generateTelemetry()

	http.HandleFunc("/api/telemetry", enableCORS(getTelemetryHandler))

	println("Server running on http://localhost:8080")
	if err := http.ListenAndServe(":8080", nil); err != nil {
		println("Error starting server:", err.Error())
	}
}
