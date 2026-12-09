package main

import (
  "encoding/json"
  "io"
  "log"
  "net/http"
  "net/mail"
  "os"
  "path/filepath"
  "strconv"
  "strings"
  "sync"
  "time"
)

type Service struct { ID string `json:"id"`; Name string `json:"name"`; Summary string `json:"summary"`; Deliverables []string `json:"deliverables"` }
type Inquiry struct { ID int `json:"id"`; Name string `json:"name"`; Email string `json:"email"`; Service string `json:"service"`; Message string `json:"message"`; Status string `json:"status"`; CreatedAt time.Time `json:"createdAt"` }
type Project struct { ID int `json:"id"`; Name string `json:"name"`; Client string `json:"client"`; Description string `json:"description"`; Status string `json:"status"`; DueDate string `json:"dueDate"`; CreatedAt time.Time `json:"createdAt"` }
type Store struct { Inquiries []Inquiry `json:"inquiries"`; Projects []Project `json:"projects"`; NextInquiryID int `json:"nextInquiryId"`; NextProjectID int `json:"nextProjectId"` }
var services = []Service{
 {"web","Web applications","Fast, secure web apps built around how your team actually works.",[]string{"Dashboards and internal tools","Customer portals","SaaS products"}},
 {"mobile","Mobile apps","Apps for Android and iOS that work well on real-world connections.",[]string{"Android and iOS apps","Offline-first design","Mobile payments"}},
 {"api","APIs and integrations","Connect your systems so data moves without manual work.",[]string{"REST APIs","Payment and SMS integrations","Data migration"}},
 {"design","Product design","Research and interface design that people find easy to use.",[]string{"User research","UX and UI design","Prototypes"}},
 {"maintenance","Maintenance and support","We keep your software updated, monitored and improving.",[]string{"Bug fixes and updates","Cloud hosting and monitoring","Feature development"}},
}
var mu sync.Mutex
var db Store
var dataPath string
func persist() error { b,e:=json.MarshalIndent(db,"","  "); if e!=nil{return e}; if e=os.MkdirAll(filepath.Dir(dataPath),0755);e!=nil{return e}; tmp:=dataPath+".tmp"; if e=os.WriteFile(tmp,b,0600);e!=nil{return e}; return os.Rename(tmp,dataPath) }
func load() { dataPath=os.Getenv("DATA_FILE"); if dataPath=="" { dataPath="data/nabibia.json" }; b,e:=os.ReadFile(dataPath); if e==nil { _=json.Unmarshal(b,&db) }; if db.NextInquiryID<1 {db.NextInquiryID=1}; if db.NextProjectID<1 {db.NextProjectID=1} }
func jsonOut(w http.ResponseWriter, code int, v any) { w.Header().Set("Content-Type","application/json"); w.Header().Set("Cache-Control","no-store"); w.WriteHeader(code); _=json.NewEncoder(w).Encode(v) }
func decode(r *http.Request,v any) error { d:=json.NewDecoder(io.LimitReader(r.Body,1<<16)); d.DisallowUnknownFields(); return d.Decode(v) }
func authorized(r *http.Request) bool { token:=os.Getenv("ADMIN_TOKEN"); return token!="" && r.Header.Get("Authorization")=="Bearer "+token }
func admin(next http.HandlerFunc) http.HandlerFunc { return func(w http.ResponseWriter,r *http.Request){ if !authorized(r){jsonOut(w,401,map[string]string{"error":"Unauthorized."});return}; next(w,r) } }
func main(){
 load()
 mux:=http.NewServeMux()
 mux.HandleFunc("GET /api/health",func(w http.ResponseWriter,r *http.Request){jsonOut(w,200,map[string]string{"status":"ok","company":"Nabibia Systems"})})
 mux.HandleFunc("POST /api/admin/login",func(w http.ResponseWriter,r *http.Request){ var in struct{Token string `json:"token"`}; if decode(r,&in)!=nil || in.Token=="" || in.Token!=os.Getenv("ADMIN_TOKEN") || os.Getenv("ADMIN_TOKEN")=="" {jsonOut(w,401,map[string]string{"error":"Invalid administrator credentials."});return}; jsonOut(w,200,map[string]any{"authenticated":true}) })
 mux.HandleFunc("GET /api/services",func(w http.ResponseWriter,r *http.Request){jsonOut(w,200,services)})
 mux.HandleFunc("POST /api/inquiries",func(w http.ResponseWriter,r *http.Request){ var in Inquiry; if decode(r,&in)!=nil {jsonOut(w,400,map[string]string{"error":"Send valid JSON."});return}; in.Name=strings.TrimSpace(in.Name); in.Email=strings.TrimSpace(in.Email); in.Message=strings.TrimSpace(in.Message); if len(in.Name)<2 {jsonOut(w,422,map[string]string{"error":"Enter your name."});return}; if _,e:=mail.ParseAddress(in.Email);e!=nil {jsonOut(w,422,map[string]string{"error":"Enter a valid email address."});return}; if len(in.Message)<10 {jsonOut(w,422,map[string]string{"error":"Tell us a little more about your project."});return}; in.Status="new"; in.CreatedAt=time.Now().UTC(); mu.Lock(); in.ID=db.NextInquiryID; db.NextInquiryID++; db.Inquiries=append(db.Inquiries,in); e:=persist(); mu.Unlock(); if e!=nil {jsonOut(w,500,map[string]string{"error":"Could not save your inquiry."});return}; jsonOut(w,201,map[string]any{"id":in.ID,"message":"Inquiry received. Thank you."}) })
 mux.HandleFunc("GET /api/admin/overview",admin(func(w http.ResponseWriter,r *http.Request){ mu.Lock(); defer mu.Unlock(); total:=len(db.Inquiries); fresh:=0; active:=0; completed:=0; for _,i:=range db.Inquiries {if i.Status=="new"{fresh++}}; for _,p:=range db.Projects {if p.Status=="in-progress"{active++};if p.Status=="completed"{completed++}}; jsonOut(w,200,map[string]int{"totalInquiries":total,"newInquiries":fresh,"totalProjects":len(db.Projects),"activeProjects":active,"completedProjects":completed}) }))
 mux.HandleFunc("GET /api/admin/inquiries",admin(func(w http.ResponseWriter,r *http.Request){mu.Lock(); defer mu.Unlock(); out:=append([]Inquiry{},db.Inquiries...); jsonOut(w,200,out)}))
 mux.HandleFunc("PATCH /api/admin/inquiries/{id}",admin(func(w http.ResponseWriter,r *http.Request){id,e:=strconv.Atoi(r.PathValue("id"));if e!=nil{jsonOut(w,400,map[string]string{"error":"Invalid inquiry id."});return};var in struct{Status string `json:"status"`};if decode(r,&in)!=nil || !oneOf(in.Status,"new","reviewing","quoted","converted","closed"){jsonOut(w,422,map[string]string{"error":"Choose a valid inquiry status."});return};mu.Lock();defer mu.Unlock();for n:=range db.Inquiries {if db.Inquiries[n].ID==id {db.Inquiries[n].Status=in.Status;if persist()!=nil{jsonOut(w,500,map[string]string{"error":"Could not save changes."});return};jsonOut(w,200,db.Inquiries[n]);return}};jsonOut(w,404,map[string]string{"error":"Inquiry not found."})}))
 mux.HandleFunc("GET /api/admin/projects",admin(func(w http.ResponseWriter,r *http.Request){mu.Lock();defer mu.Unlock();jsonOut(w,200,db.Projects)}))
 mux.HandleFunc("POST /api/admin/projects",admin(func(w http.ResponseWriter,r *http.Request){var p Project;if decode(r,&p)!=nil{jsonOut(w,400,map[string]string{"error":"Send valid project details."});return};p.Name=strings.TrimSpace(p.Name);p.Client=strings.TrimSpace(p.Client);if p.Name==""||p.Client==""||!oneOf(p.Status,"planning","in-progress","on-hold","completed"){jsonOut(w,422,map[string]string{"error":"Project name, client and a valid status are required."});return};p.CreatedAt=time.Now().UTC();mu.Lock();defer mu.Unlock();p.ID=db.NextProjectID;db.NextProjectID++;db.Projects=append(db.Projects,p);if persist()!=nil{jsonOut(w,500,map[string]string{"error":"Could not save project."});return};jsonOut(w,201,p)}))
 mux.HandleFunc("PATCH /api/admin/projects/{id}",admin(func(w http.ResponseWriter,r *http.Request){id,e:=strconv.Atoi(r.PathValue("id"));if e!=nil{jsonOut(w,400,map[string]string{"error":"Invalid project id."});return};var in struct{Status string `json:"status"`};if decode(r,&in)!=nil||!oneOf(in.Status,"planning","in-progress","on-hold","completed"){jsonOut(w,422,map[string]string{"error":"Choose a valid project status."});return};mu.Lock();defer mu.Unlock();for n:=range db.Projects{if db.Projects[n].ID==id{db.Projects[n].Status=in.Status;if persist()!=nil{jsonOut(w,500,map[string]string{"error":"Could not save changes."});return};jsonOut(w,200,db.Projects[n]);return}};jsonOut(w,404,map[string]string{"error":"Project not found."})}))
 staticDir:=os.Getenv("STATIC_DIR");if staticDir==""{staticDir="frontend/dist"};static:=http.FileServer(http.Dir(staticDir));handler:=http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){w.Header().Set("X-Content-Type-Options","nosniff");w.Header().Set("Referrer-Policy","strict-origin-when-cross-origin");if strings.HasPrefix(r.URL.Path,"/api/"){mux.ServeHTTP(w,r);return};if _,e:=os.Stat(filepath.Join(staticDir,filepath.Clean("/"+r.URL.Path)));e!=nil{r.URL.Path="/"};static.ServeHTTP(w,r)})
 addr:=":"+os.Getenv("PORT");if os.Getenv("PORT")==""{addr=":8080"};log.Printf("Nabibia Systems API listening on %s",addr);log.Fatal(http.ListenAndServe(addr,handler))
}
func oneOf(v string, allowed ...string) bool {for _,a:=range allowed{if v==a{return true}};return false}
