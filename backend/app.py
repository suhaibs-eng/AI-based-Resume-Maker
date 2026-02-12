"""
AI-Powered Resume Builder Backend
Uses Groq API for AI-powered resume enhancement and Google Sheets for data storage
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from groq import Groq
import gspread
from google.oauth2.service_account import Credentials
import os
import json
from datetime import datetime
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

# Initialize Groq client
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Google Sheets Setup
SCOPES = [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive'
]

def get_google_sheets_client():
    """Initialize and return Google Sheets client"""
    try:
        creds_path = os.getenv("GOOGLE_CREDENTIALS_PATH", "credentials.json")
        if os.path.exists(creds_path):
            creds = Credentials.from_service_account_file(creds_path, scopes=SCOPES)
            client = gspread.authorize(creds)
            return client
        else:
            print("Warning: Google credentials file not found. Google Sheets features will be disabled.")
            return None
    except Exception as e:
        print(f"Error initializing Google Sheets: {e}")
        return None

def get_or_create_spreadsheet(client, spreadsheet_name="AI_Resume_Builder_Data"):
    """Get existing spreadsheet or create a new one"""
    try:
        spreadsheet = client.open(spreadsheet_name)
    except gspread.SpreadsheetNotFound:
        spreadsheet = client.create(spreadsheet_name)
        # Create headers in the first sheet
        worksheet = spreadsheet.sheet1
        worksheet.update('A1:H1', [['ID', 'Name', 'Email', 'Phone', 'Created_At', 'Resume_Data', 'AI_Summary', 'Status']])
    return spreadsheet

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "AI Resume Builder API is running"})

@app.route('/api/generate-summary', methods=['POST'])
def generate_summary():
    """Generate AI-powered professional summary using Groq"""
    try:
        data = request.json
        name = data.get('name', '')
        experience = data.get('experience', '')
        skills = data.get('skills', '')
        education = data.get('education', '')
        job_title = data.get('jobTitle', '')
        
        prompt = f"""Generate a compelling professional summary for a resume with the following details:
        
Name: {name}
Target Job Title: {job_title}
Experience: {experience}
Skills: {skills}
Education: {education}

Create a 3-4 sentence professional summary that:
1. Highlights the candidate's key strengths
2. Mentions relevant experience and skills
3. Shows enthusiasm and career goals
4. Is written in first person
5. Is ATS-friendly

Return ONLY the professional summary text, no additional formatting or explanations."""

        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert resume writer who creates compelling, professional summaries that help candidates stand out."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.7,
            max_tokens=300
        )
        
        summary = chat_completion.choices[0].message.content
        return jsonify({"success": True, "summary": summary})
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/enhance-experience', methods=['POST'])
def enhance_experience():
    """Enhance work experience bullet points using AI"""
    try:
        data = request.json
        experience_text = data.get('experience', '')
        job_title = data.get('jobTitle', '')
        
        prompt = f"""Enhance the following work experience description for a {job_title} position. 
Transform it into powerful, action-oriented bullet points:

Original experience:
{experience_text}

Create 3-5 bullet points that:
1. Start with strong action verbs
2. Include quantifiable achievements where possible
3. Highlight impact and results
4. Are ATS-friendly with relevant keywords
5. Are concise but impactful

Return ONLY the enhanced bullet points, one per line starting with •"""

        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert resume writer specializing in transforming job descriptions into impactful, achievement-focused bullet points."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.7,
            max_tokens=500
        )
        
        enhanced = chat_completion.choices[0].message.content
        return jsonify({"success": True, "enhanced": enhanced})
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/suggest-skills', methods=['POST'])
def suggest_skills():
    """Suggest relevant skills based on job title and experience"""
    try:
        data = request.json
        job_title = data.get('jobTitle', '')
        current_skills = data.get('currentSkills', '')
        
        prompt = f"""Based on the job title "{job_title}" and current skills: {current_skills}

Suggest 10 additional relevant skills that would strengthen a resume for this role.
Include a mix of:
1. Technical/hard skills
2. Soft skills
3. Industry-specific tools or technologies
4. Certifications or methodologies

Return ONLY the skills as a comma-separated list, no explanations."""

        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are a career counselor and resume expert who knows exactly which skills employers look for in different roles."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.8,
            max_tokens=200
        )
        
        skills = chat_completion.choices[0].message.content
        return jsonify({"success": True, "skills": skills})
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/review-resume', methods=['POST'])
def review_resume():
    """Get AI-powered resume review and suggestions"""
    try:
        data = request.json
        resume_content = json.dumps(data.get('resumeData', {}))
        
        prompt = f"""Review the following resume data and provide constructive feedback:

{resume_content}

Provide a comprehensive review including:
1. Overall Score (out of 100)
2. Strengths (3 points)
3. Areas for Improvement (3 points)
4. ATS Compatibility Tips (3 points)
5. One actionable recommendation

Format your response as a structured review with clear headings."""

        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are a professional resume reviewer and career coach who provides detailed, actionable feedback to help candidates improve their resumes."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.6,
            max_tokens=800
        )
        
        review = chat_completion.choices[0].message.content
        return jsonify({"success": True, "review": review})
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/save-resume', methods=['POST'])
def save_resume():
    """Save resume data to Google Sheets"""
    try:
        client = get_google_sheets_client()
        if not client:
            return jsonify({"success": False, "error": "Google Sheets not configured"}), 400
        
        data = request.json
        spreadsheet = get_or_create_spreadsheet(client)
        worksheet = spreadsheet.sheet1
        
        # Generate unique ID
        resume_id = f"RES_{datetime.now().strftime('%Y%m%d%H%M%S')}"
        
        # Prepare row data
        row_data = [
            resume_id,
            data.get('personalInfo', {}).get('name', ''),
            data.get('personalInfo', {}).get('email', ''),
            data.get('personalInfo', {}).get('phone', ''),
            datetime.now().isoformat(),
            json.dumps(data),
            data.get('summary', ''),
            'Active'
        ]
        
        # Append to sheet
        worksheet.append_row(row_data)
        
        return jsonify({
            "success": True, 
            "message": "Resume saved successfully",
            "resumeId": resume_id
        })
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/get-resumes', methods=['GET'])
def get_resumes():
    """Get all saved resumes from Google Sheets"""
    try:
        client = get_google_sheets_client()
        if not client:
            return jsonify({"success": False, "error": "Google Sheets not configured"}), 400
        
        spreadsheet = get_or_create_spreadsheet(client)
        worksheet = spreadsheet.sheet1
        
        # Get all records
        records = worksheet.get_all_records()
        
        # Parse resume data
        resumes = []
        for record in records:
            try:
                resume_data = json.loads(record.get('Resume_Data', '{}'))
                resumes.append({
                    "id": record.get('ID'),
                    "name": record.get('Name'),
                    "email": record.get('Email'),
                    "createdAt": record.get('Created_At'),
                    "status": record.get('Status'),
                    "data": resume_data
                })
            except:
                continue
        
        return jsonify({"success": True, "resumes": resumes})
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/get-resume/<resume_id>', methods=['GET'])
def get_resume(resume_id):
    """Get a specific resume by ID from Google Sheets"""
    try:
        client = get_google_sheets_client()
        if not client:
            return jsonify({"success": False, "error": "Google Sheets not configured"}), 400
        
        spreadsheet = get_or_create_spreadsheet(client)
        worksheet = spreadsheet.sheet1
        
        # Find the resume by ID
        records = worksheet.get_all_records()
        for record in records:
            if record.get('ID') == resume_id:
                resume_data = json.loads(record.get('Resume_Data', '{}'))
                return jsonify({
                    "success": True,
                    "resume": {
                        "id": record.get('ID'),
                        "name": record.get('Name'),
                        "email": record.get('Email'),
                        "createdAt": record.get('Created_At'),
                        "status": record.get('Status'),
                        "data": resume_data
                    }
                })
        
        return jsonify({"success": False, "error": "Resume not found"}), 404
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/delete-resume/<resume_id>', methods=['DELETE'])
def delete_resume(resume_id):
    """Delete a resume from Google Sheets"""
    try:
        client = get_google_sheets_client()
        if not client:
            return jsonify({"success": False, "error": "Google Sheets not configured"}), 400
        
        spreadsheet = get_or_create_spreadsheet(client)
        worksheet = spreadsheet.sheet1
        
        # Find and delete the row
        cell = worksheet.find(resume_id)
        if cell:
            worksheet.delete_rows(cell.row)
            return jsonify({"success": True, "message": "Resume deleted successfully"})
        
        return jsonify({"success": False, "error": "Resume not found"}), 404
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/generate-cover-letter', methods=['POST'])
def generate_cover_letter():
    """Generate AI-powered cover letter"""
    try:
        data = request.json
        resume_data = data.get('resumeData', {})
        company_name = data.get('companyName', 'the company')
        job_description = data.get('jobDescription', '')
        
        personal_info = resume_data.get('personalInfo', {})
        experience = resume_data.get('experience', [])
        skills = resume_data.get('skills', [])
        
        prompt = f"""Generate a professional cover letter for the following candidate applying to {company_name}:

Candidate Information:
- Name: {personal_info.get('name', '')}
- Target Position: {personal_info.get('jobTitle', '')}
- Experience: {json.dumps(experience)}
- Skills: {', '.join(skills) if isinstance(skills, list) else skills}

Job Description:
{job_description}

Create a compelling cover letter that:
1. Has a strong opening that shows enthusiasm
2. Highlights relevant experience and achievements
3. Demonstrates knowledge of the company (use placeholder if needed)
4. Connects candidate's skills to job requirements
5. Has a confident closing with call to action
6. Is professional but personable

Return the complete cover letter with proper formatting."""

        chat_completion = groq_client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert cover letter writer who creates compelling, personalized cover letters that help candidates stand out."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.7,
            max_tokens=1000
        )
        
        cover_letter = chat_completion.choices[0].message.content
        return jsonify({"success": True, "coverLetter": cover_letter})
    
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
