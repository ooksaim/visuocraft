const AIRTABLE_TOKEN = process.env.AIRTABLE_TOKEN;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
const AIRTABLE_TABLE_ID = process.env.AIRTABLE_TABLE_ID;

async function readJsonBody(req) {
  if (req.body && Object.keys(req.body).length > 0) {
    return req.body;
  }

  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      if (!data) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", (error) => reject(error));
  });
}

module.exports = async (req, res) => {
  if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID || !AIRTABLE_TABLE_ID) {
    res.statusCode = 500;
    res.json({
      ok: false,
      error: "Missing Airtable environment configuration",
    });
    return;
  }

  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    res.end("Method Not Allowed");
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    res.statusCode = 400;
    res.json({ ok: false, error: "Invalid JSON body" });
    return;
  }

  const {
    Name,
    Email,
    "Phone Number": phoneNumber,
    "Company Name": companyName,
    "Video Type": videoType,
  } = body || {};

  if (!Name || !Email || !companyName || !videoType) {
    res.statusCode = 400;
    res.json({ ok: false, error: "Missing required fields" });
    return;
  }

  const fields = {
    Name,
    Email,
    "Phone Number": phoneNumber || "",
    "Company Name": companyName,
    "Video Type": videoType,
  };

  try {
    const response = await fetch(
      `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AIRTABLE_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ records: [{ fields }] }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      res.statusCode = response.status;
      res.json({
        ok: false,
        error: "Airtable error",
        status: response.status,
        details: data,
      });
      return;
    }

    res.statusCode = 200;
    res.json({
      ok: true,
      message: "Lead added successfully",
      airtable: data,
    });
  } catch (error) {
    res.statusCode = 500;
    res.json({ ok: false, error: "Server error" });
  }
};

