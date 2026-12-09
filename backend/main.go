package main

import (
	"encoding/json"
	"log"
	"net/http"
	"net/mail"
	"os"
	"strings"
	"sync"
	"time"
)

type Service struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Summary     string   `json:"summary"`
	Deliverables []string `json:"deliverables"`
}

type Inquiry struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Service   string    `json:"service"`
	Message   string    `json:"message"`
	CreatedAt time.Time `json:"createdAt"`
}

var services = []Service{
	{"web", "Web applications", "Fast, secure web apps built around how your team actually works.",
		[]string{"Dashboards and internal tools", "Customer portals", "SaaS products"}},
	{"mobile", "Mobile apps", "Apps for Android and iOS that work well on real-world connections.",
		[]string{"Android and iOS apps", "Offline-first design", "Mobile payments"}},
	{"api", "APIs and integrations", "Connect your systems so data moves without manual work.",
		[]string{"REST and GraphQL APIs", "Payment and SMS integrations", "Data migration"}},
	{"design", "Product design", "Research and interface design that people find easy to use.",
		[]string{"User research", "UX and UI design", "Prototypes"}},
	{"maintenance", "Maintenance and support", "We keep your software updated, monitored and improving.",
		[]string{"Bug fixes and updates", "Cloud hosting and monitoring", "Feature development"}},
}

var (
	mu        sync.Mutex
	inquiries []Inquiry
)

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func main() {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, map[string]string{"status": "ok", "company": "Nabibia Systems"})
	})

	mux.HandleFunc("GET /api/services", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, services)
	})

	mux.HandleFunc("POST /api/inquiries", func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, 1<<16)
		var in Inquiry
		if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
			writeJSON(w, 400, map[string]string{"error": "Send valid JSON."})
			return
		}
		in.Name = strings.TrimSpace(in.Name)
		in.Message = strings.TrimSpace(in.Message)
		if in.Name == "" {
			writeJSON(w, 422, map[string]string{"error": "Enter your name."})
			return
		}
		if _, err := mail.ParseAddress(in.Email); err != nil {
			writeJSON(w, 422, map[string]string{"error": "Enter a valid email address."})
			return
		}
		if len(in.Message) < 10 {
			writeJSON(w, 422, map[string]string{"error": "Tell us a little more (at least 10 characters)."})
			return
		}
		mu.Lock()
		in.ID = len(inquiries) + 1
		in.CreatedAt = time.Now().UTC()
		inquiries = append(inquiries, in)
		mu.Unlock()
		writeJSON(w, 201, map[string]any{"id": in.ID, "message": "Thanks. We'll reply within one working day."})
	})

	// Staff-only list. Set ADMIN_TOKEN to enable.
	mux.HandleFunc("GET /api/inquiries", func(w http.ResponseWriter, r *http.Request) {
		token := os.Getenv("ADMIN_TOKEN")
		if token == "" || r.Header.Get("Authorization") != "Bearer "+token {
			writeJSON(w, 401, map[string]string{"error": "Unauthorized."})
			return
		}
		mu.Lock()
		defer mu.Unlock()
		writeJSON(w, 200, inquiries)
	})

	addr := ":8080"
	if p := os.Getenv("PORT"); p != "" {
		addr = ":" + p
	}
	log.Printf("Nabibia Systems API listening on %s", addr)
	log.Fatal(http.ListenAndServe(addr, mux))
}
