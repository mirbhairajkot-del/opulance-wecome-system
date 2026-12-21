require("dotenv").config();

const express = require("express");
const { createClient } = require("@supabase/supabase-js");

const app = express();

app.use(express.json());
app.use(express.static(__dirname));
app.get("/screen", (req, res) => {
  res.sendFile(__dirname + "/screen.html");
});
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY
);
app.get("/api/welcome", async (req, res) => {
  const { location } = req.query;

  if (!location) {
    return res.status(400).json({ error: "Location is required" });
  }

  const { data, error } = await supabase
    .from("welcome_messages")
    .select("*")
    .eq("location", location)
    .maybeSingle();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data || {});
});

app.post("/api/welcome", async (req, res) => {
  const { location, client_name, services, expert } = req.body;

  if (!location || !client_name) {
    return res.status(400).json({
      error: "Location and client name are required"
    });
  }

  const { data, error } = await supabase
    .from("welcome_messages")
    .upsert(
      {
        location,
        client_name,
        services: services || "",
        expert: expert || "",
        updated_at: new Date().toISOString()
      },
      { onConflict: "location" }
    )
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ success: true, data });
});

app.get("/health", (req, res) => {
  res.json({ status: "OPULANCE server running" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`OPULANCE server running on port ${PORT}`);
});
