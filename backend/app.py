from __future__ import annotations
from datetime import datetime, timezone
from uuid import uuid4
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
# Replace this in-memory demo repository with MongoDB collections for deployment.
db = {"businesses": {}, "users": {}, "records": {}}

def now(): return datetime.now(timezone.utc).isoformat()
def error(message, status=400): return jsonify({"error": message}), status

@app.get('/api/health')
def health(): return jsonify({"status":"ok", "service":"bol-khata-api", "time":now()})

@app.get('/api/businesses')
def list_businesses(): return jsonify(list(db['businesses'].values()))

@app.post('/api/businesses')
def create_business():
    payload=request.get_json(silent=True) or {}
    profile=payload.get('profile') or {}
    if not profile.get('type'): return error('profile.type is required')
    business={"id":str(uuid4()), "profile":profile, "settings":payload.get('settings',{}), "createdAt":now()}
    db['businesses'][business['id']]=business; db['records'][business['id']]={k:[] for k in ('customers','suppliers','products','services','transactions','payments','expenses','inventory','invoices','reports','orders','appointments','projects','productionBatches')}
    return jsonify(business),201

@app.get('/api/businesses/<business_id>')
def get_business(business_id):
    business=db['businesses'].get(business_id)
    if not business:return error('Business not found',404)
    return jsonify({**business,"data":db['records'].get(business_id,{})})

@app.patch('/api/businesses/<business_id>')
def update_business(business_id):
    business=db['businesses'].get(business_id)
    if not business:return error('Business not found',404)
    payload=request.get_json(silent=True) or {}; business.update({k:v for k,v in payload.items() if k in ('profile','settings')})
    return jsonify(business)

@app.get('/api/businesses/<business_id>/<collection>')
def list_records(business_id,collection):
    records=db['records'].get(business_id)
    if records is None:return error('Business not found',404)
    if collection not in records:return error('Unsupported business collection',404)
    return jsonify(records[collection])

@app.post('/api/businesses/<business_id>/<collection>')
def create_record(business_id,collection):
    records=db['records'].get(business_id)
    if records is None:return error('Business not found',404)
    if collection not in records:return error('Unsupported business collection',404)
    payload=request.get_json(silent=True) or {}
    record={"id":str(uuid4()),"createdAt":now(),**payload}
    records[collection].append(record)
    return jsonify(record),201

@app.post('/api/voice/parse')
def parse_voice():
    payload=request.get_json(silent=True) or {}; text=payload.get('text','').strip(); profile=payload.get('profile') or {}
    if not text:return error('text is required')
    # Intent parsing lives in the frontend demo parser today; this endpoint is the
    # stable adapter boundary for a future LLM or server-side parser.
    return jsonify({"text":text,"businessType":profile.get('type','custom'),"requiresConfirmation":True,"status":"parser-adapter-ready"})

if __name__=='__main__': app.run(host='0.0.0.0',port=5000,debug=True)
