/**
 * AI Resume Builder - Main Application JavaScript
 */

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// State Management
let currentStep = 1;
const totalSteps = 5;
let experienceCount = 1;
let educationCount = 1;
let currentTemplate = 'professional';
let resumeData = {
    personalInfo: {},
    experience: [],
    education: [],
    skills: {},
    summary: ''
};

// ===== Navigation Functions =====

document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    updatePreview();
    loadSavedResumes();
    
    // Add input listeners for live preview
    document.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('input', () => {
            collectFormData();
            updatePreview();
        });
    });
});

function initializeNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            switchSection(section);
        });
    });
}

function switchSection(section) {
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.section === section);
    });

    // Update sections
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`${section}-section`).classList.add('active');

    // Load saved resumes if switching to saved section
    if (section === 'saved') {
        loadSavedResumes();
    }

    // Update full preview if switching to preview section
    if (section === 'preview') {
        collectFormData();
        renderFullPreview();
    }
}

// ===== Form Step Navigation =====

function nextStep() {
    if (currentStep < totalSteps) {
        // Validate current step
        if (!validateStep(currentStep)) {
            showToast('Please fill in all required fields', 'error');
            return;
        }

        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
        document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('active');
        document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('completed');

        currentStep++;

        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');
        document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('active');

        updateNavigationButtons();
        collectFormData();
        updatePreview();
    }
}

function prevStep() {
    if (currentStep > 1) {
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
        document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('active');

        currentStep--;

        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');
        document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('active');
        document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('completed');

        updateNavigationButtons();
    }
}

function updateNavigationButtons() {
    const prevBtn = document.querySelector('.btn-prev');
    const nextBtn = document.querySelector('.btn-next');
    const saveBtn = document.querySelector('.btn-save');

    prevBtn.style.display = currentStep === 1 ? 'none' : 'flex';
    nextBtn.style.display = currentStep === totalSteps ? 'none' : 'flex';
    saveBtn.style.display = currentStep === totalSteps ? 'flex' : 'none';
}

function validateStep(step) {
    const stepElement = document.querySelector(`.form-step[data-step="${step}"]`);
    const requiredFields = stepElement.querySelectorAll('input[required], textarea[required]');
    
    let isValid = true;
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#ef4444';
            isValid = false;
        } else {
            field.style.borderColor = '';
        }
    });

    return isValid;
}

// ===== Experience Management =====

function addExperience() {
    const container = document.getElementById('experience-container');
    const index = experienceCount;
    
    const experienceHTML = `
        <div class="experience-entry" data-index="${index}">
            <div class="entry-header">
                <span class="entry-title">Experience #${index + 1}</span>
                <button type="button" class="btn-remove" onclick="removeExperience(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>Job Title *</label>
                    <input type="text" name="exp_title_${index}" required placeholder="Software Engineer">
                </div>
                <div class="form-group">
                    <label>Company *</label>
                    <input type="text" name="exp_company_${index}" required placeholder="Tech Company Inc.">
                </div>
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label>Start Date *</label>
                    <input type="month" name="exp_start_${index}" required>
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="month" name="exp_end_${index}">
                    <label class="checkbox-label">
                        <input type="checkbox" name="exp_current_${index}" onchange="toggleCurrentJob(${index})">
                        Currently working here
                    </label>
                </div>
            </div>

            <div class="form-group">
                <label>Description</label>
                <textarea name="exp_desc_${index}" rows="4" placeholder="Describe your responsibilities and achievements..."></textarea>
                <button type="button" class="btn-ai" onclick="enhanceExperience(${index})">
                    <i class="fas fa-magic"></i> AI Enhance
                </button>
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', experienceHTML);
    experienceCount++;

    // Add input listeners to new fields
    container.querySelectorAll(`[data-index="${index}"] input, [data-index="${index}"] textarea`).forEach(input => {
        input.addEventListener('input', () => {
            collectFormData();
            updatePreview();
        });
    });
}

function removeExperience(index) {
    const entry = document.querySelector(`.experience-entry[data-index="${index}"]`);
    if (entry && document.querySelectorAll('.experience-entry').length > 1) {
        entry.remove();
        collectFormData();
        updatePreview();
    } else {
        showToast('You need at least one experience entry', 'error');
    }
}

function toggleCurrentJob(index) {
    const checkbox = document.querySelector(`input[name="exp_current_${index}"]`);
    const endDateInput = document.querySelector(`input[name="exp_end_${index}"]`);
    
    if (checkbox.checked) {
        endDateInput.value = '';
        endDateInput.disabled = true;
    } else {
        endDateInput.disabled = false;
    }
    
    collectFormData();
    updatePreview();
}

// ===== Education Management =====

function addEducation() {
    const container = document.getElementById('education-container');
    const index = educationCount;
    
    const educationHTML = `
        <div class="education-entry" data-index="${index}">
            <div class="entry-header">
                <span class="entry-title">Education #${index + 1}</span>
                <button type="button" class="btn-remove" onclick="removeEducation(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>Degree *</label>
                    <input type="text" name="edu_degree_${index}" required placeholder="Bachelor of Science in Computer Science">
                </div>
                <div class="form-group">
                    <label>Institution *</label>
                    <input type="text" name="edu_institution_${index}" required placeholder="University Name">
                </div>
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label>Graduation Year *</label>
                    <input type="number" name="edu_year_${index}" required min="1950" max="2030" placeholder="2020">
                </div>
                <div class="form-group">
                    <label>GPA (Optional)</label>
                    <input type="text" name="edu_gpa_${index}" placeholder="3.8/4.0">
                </div>
            </div>

            <div class="form-group">
                <label>Relevant Coursework/Achievements</label>
                <textarea name="edu_details_${index}" rows="2" placeholder="Dean's List, Relevant courses..."></textarea>
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', educationHTML);
    educationCount++;

    // Add input listeners to new fields
    container.querySelectorAll(`[data-index="${index}"] input, [data-index="${index}"] textarea`).forEach(input => {
        input.addEventListener('input', () => {
            collectFormData();
            updatePreview();
        });
    });
}

function removeEducation(index) {
    const entry = document.querySelector(`.education-entry[data-index="${index}"]`);
    if (entry && document.querySelectorAll('.education-entry').length > 1) {
        entry.remove();
        collectFormData();
        updatePreview();
    } else {
        showToast('You need at least one education entry', 'error');
    }
}

// ===== Data Collection =====

function collectFormData() {
    // Personal Info
    resumeData.personalInfo = {
        name: document.getElementById('fullName')?.value || '',
        jobTitle: document.getElementById('jobTitle')?.value || '',
        email: document.getElementById('email')?.value || '',
        phone: document.getElementById('phone')?.value || '',
        location: document.getElementById('location')?.value || '',
        linkedin: document.getElementById('linkedin')?.value || '',
        portfolio: document.getElementById('portfolio')?.value || ''
    };

    // Experience
    resumeData.experience = [];
    document.querySelectorAll('.experience-entry').forEach(entry => {
        const index = entry.dataset.index;
        const title = document.querySelector(`input[name="exp_title_${index}"]`)?.value;
        const company = document.querySelector(`input[name="exp_company_${index}"]`)?.value;
        
        if (title || company) {
            resumeData.experience.push({
                title: title || '',
                company: company || '',
                startDate: document.querySelector(`input[name="exp_start_${index}"]`)?.value || '',
                endDate: document.querySelector(`input[name="exp_current_${index}"]`)?.checked ? 'Present' : 
                         document.querySelector(`input[name="exp_end_${index}"]`)?.value || '',
                description: document.querySelector(`textarea[name="exp_desc_${index}"]`)?.value || ''
            });
        }
    });

    // Education
    resumeData.education = [];
    document.querySelectorAll('.education-entry').forEach(entry => {
        const index = entry.dataset.index;
        const degree = document.querySelector(`input[name="edu_degree_${index}"]`)?.value;
        const institution = document.querySelector(`input[name="edu_institution_${index}"]`)?.value;
        
        if (degree || institution) {
            resumeData.education.push({
                degree: degree || '',
                institution: institution || '',
                year: document.querySelector(`input[name="edu_year_${index}"]`)?.value || '',
                gpa: document.querySelector(`input[name="edu_gpa_${index}"]`)?.value || '',
                details: document.querySelector(`textarea[name="edu_details_${index}"]`)?.value || ''
            });
        }
    });

    // Skills
    resumeData.skills = {
        technical: document.getElementById('technicalSkills')?.value || '',
        soft: document.getElementById('softSkills')?.value || '',
        languages: document.getElementById('languages')?.value || '',
        certifications: document.getElementById('certifications')?.value || ''
    };

    // Summary
    resumeData.summary = document.getElementById('professionalSummary')?.value || '';

    return resumeData;
}

// ===== Preview Rendering =====

function updatePreview() {
    const preview = document.getElementById('resume-document');
    const data = resumeData;
    
    // Maintain template class
    preview.className = `resume-document template-${currentTemplate}`;

    // Check if there's any data to show
    if (!data.personalInfo.name && !data.experience.length && !data.education.length) {
        preview.innerHTML = `
            <div class="preview-placeholder">
                <i class="fas fa-file-alt"></i>
                <p>Your resume preview will appear here as you fill in the form</p>
            </div>
        `;
        return;
    }

    preview.innerHTML = generateResumeHTML(data);
}

function generateResumeHTML(data) {
    const formatDate = (dateStr) => {
        if (!dateStr || dateStr === 'Present') return dateStr || '';
        const date = new Date(dateStr + '-01');
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };

    let html = `
        <div class="resume-header">
            <div class="resume-name">${data.personalInfo.name || 'Your Name'}</div>
            <div class="resume-title">${data.personalInfo.jobTitle || 'Professional Title'}</div>
            <div class="resume-contact">
                ${data.personalInfo.email ? `<span><i class="fas fa-envelope"></i> ${data.personalInfo.email}</span>` : ''}
                ${data.personalInfo.phone ? `<span><i class="fas fa-phone"></i> ${data.personalInfo.phone}</span>` : ''}
                ${data.personalInfo.location ? `<span><i class="fas fa-map-marker-alt"></i> ${data.personalInfo.location}</span>` : ''}
                ${data.personalInfo.linkedin ? `<span><i class="fab fa-linkedin"></i> LinkedIn</span>` : ''}
                ${data.personalInfo.portfolio ? `<span><i class="fas fa-globe"></i> Portfolio</span>` : ''}
            </div>
        </div>
    `;

    // Professional Summary
    if (data.summary) {
        html += `
            <div class="resume-section">
                <div class="resume-section-title">Professional Summary</div>
                <div class="resume-summary">${data.summary}</div>
            </div>
        `;
    }

    // Experience
    if (data.experience.length > 0) {
        html += `
            <div class="resume-section">
                <div class="resume-section-title">Experience</div>
                ${data.experience.map(exp => `
                    <div class="resume-experience-item">
                        <div class="resume-item-header">
                            <div>
                                <div class="resume-item-title">${exp.title}</div>
                                <div class="resume-item-company">${exp.company}</div>
                            </div>
                            <div class="resume-item-date">${formatDate(exp.startDate)} - ${formatDate(exp.endDate) || 'Present'}</div>
                        </div>
                        ${exp.description ? `
                            <ul class="resume-item-description">
                                ${exp.description.split('\n').filter(line => line.trim()).map(line => 
                                    `<li>${line.replace(/^[•\-]\s*/, '')}</li>`
                                ).join('')}
                            </ul>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Education
    if (data.education.length > 0) {
        html += `
            <div class="resume-section">
                <div class="resume-section-title">Education</div>
                ${data.education.map(edu => `
                    <div class="resume-education-item">
                        <div class="resume-item-header">
                            <div>
                                <div class="resume-item-title">${edu.degree}</div>
                                <div class="resume-item-company">${edu.institution}</div>
                            </div>
                            <div class="resume-item-date">${edu.year}${edu.gpa ? ` | GPA: ${edu.gpa}` : ''}</div>
                        </div>
                        ${edu.details ? `<div class="resume-item-description"><li>${edu.details}</li></div>` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Skills
    if (data.skills.technical || data.skills.soft || data.skills.languages || data.skills.certifications) {
        html += `
            <div class="resume-section">
                <div class="resume-section-title">Skills</div>
                <div class="resume-skills">
                    ${data.skills.technical ? `
                        <div class="resume-skill-category">
                            <span class="resume-skill-label">Technical: </span>
                            <span class="resume-skill-items">${data.skills.technical}</span>
                        </div>
                    ` : ''}
                    ${data.skills.soft ? `
                        <div class="resume-skill-category">
                            <span class="resume-skill-label">Soft Skills: </span>
                            <span class="resume-skill-items">${data.skills.soft}</span>
                        </div>
                    ` : ''}
                    ${data.skills.languages ? `
                        <div class="resume-skill-category">
                            <span class="resume-skill-label">Languages: </span>
                            <span class="resume-skill-items">${data.skills.languages}</span>
                        </div>
                    ` : ''}
                    ${data.skills.certifications ? `
                        <div class="resume-skill-category">
                            <span class="resume-skill-label">Certifications: </span>
                            <span class="resume-skill-items">${data.skills.certifications}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    return html;
}

function renderFullPreview() {
    const fullPreview = document.getElementById('full-resume-preview');
    fullPreview.className = `full-resume template-${currentTemplate}`;
    fullPreview.innerHTML = generateResumeHTML(resumeData);
}

function showPreview() {
    collectFormData();
    switchSection('preview');
}

// ===== AI Functions =====

async function generateSummary() {
    showLoading('Generating professional summary...');

    try {
        const response = await fetch(`${API_BASE_URL}/generate-summary`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: resumeData.personalInfo.name,
                jobTitle: resumeData.personalInfo.jobTitle,
                experience: resumeData.experience.map(e => `${e.title} at ${e.company}: ${e.description}`).join('\n'),
                skills: `${resumeData.skills.technical}, ${resumeData.skills.soft}`,
                education: resumeData.education.map(e => `${e.degree} from ${e.institution}`).join(', ')
            })
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('professionalSummary').value = data.summary;
            resumeData.summary = data.summary;
            updatePreview();
            showToast('Summary generated successfully!', 'success');
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }

    hideLoading();
}

async function enhanceExperience(index) {
    const descTextarea = document.querySelector(`textarea[name="exp_desc_${index}"]`);
    const jobTitle = document.querySelector(`input[name="exp_title_${index}"]`)?.value;
    const experience = descTextarea?.value;

    if (!experience) {
        showToast('Please enter some experience description first', 'error');
        return;
    }

    showLoading('Enhancing experience with AI...');

    try {
        const response = await fetch(`${API_BASE_URL}/enhance-experience`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                experience: experience,
                jobTitle: jobTitle
            })
        });

        const data = await response.json();

        if (data.success) {
            descTextarea.value = data.enhanced;
            collectFormData();
            updatePreview();
            showToast('Experience enhanced successfully!', 'success');
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }

    hideLoading();
}

async function suggestSkills() {
    const jobTitle = resumeData.personalInfo.jobTitle;
    const currentSkills = resumeData.skills.technical;

    if (!jobTitle) {
        showToast('Please enter your target job title first', 'error');
        return;
    }

    showLoading('Getting AI skill suggestions...');

    try {
        const response = await fetch(`${API_BASE_URL}/suggest-skills`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jobTitle: jobTitle,
                currentSkills: currentSkills
            })
        });

        const data = await response.json();

        if (data.success) {
            const suggestionsContainer = document.getElementById('skill-suggestions');
            const suggestionsList = document.getElementById('suggested-skills-list');
            
            const skills = data.skills.split(',').map(s => s.trim());
            suggestionsList.innerHTML = skills.map(skill => 
                `<span class="skill-tag" onclick="addSkill('${skill}')">${skill}</span>`
            ).join('');
            
            suggestionsContainer.style.display = 'block';
            showToast('Skills suggested successfully!', 'success');
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }

    hideLoading();
}

function addSkill(skill) {
    const technicalSkills = document.getElementById('technicalSkills');
    if (technicalSkills.value) {
        technicalSkills.value += ', ' + skill;
    } else {
        technicalSkills.value = skill;
    }
    collectFormData();
    updatePreview();
    showToast(`Added "${skill}" to your skills`, 'success');
}

async function reviewResume() {
    collectFormData();
    
    showLoading('AI is reviewing your resume...');

    try {
        const response = await fetch(`${API_BASE_URL}/review-resume`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resumeData: resumeData })
        });

        const data = await response.json();

        if (data.success) {
            const reviewContainer = document.getElementById('ai-review');
            const reviewContent = document.getElementById('review-content');
            
            reviewContent.innerHTML = formatReviewContent(data.review);
            reviewContainer.style.display = 'block';
            showToast('Resume review complete!', 'success');
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }

    hideLoading();
}

function formatReviewContent(review) {
    return review
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/^(\d+\.)/gm, '<br><strong>$1</strong>')
        .replace(/^-\s/gm, '<br>• ')
        .replace(/\n/g, '<br>');
}

function generateCoverLetter() {
    const coverLetterSection = document.getElementById('cover-letter-section');
    coverLetterSection.style.display = coverLetterSection.style.display === 'none' ? 'block' : 'none';
}

async function generateCoverLetterContent() {
    const companyName = document.getElementById('companyName')?.value || '';
    const jobDescription = document.getElementById('jobDescription')?.value || '';

    collectFormData();
    showLoading('Generating cover letter...');

    try {
        const response = await fetch(`${API_BASE_URL}/generate-cover-letter`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                resumeData: resumeData,
                companyName: companyName,
                jobDescription: jobDescription
            })
        });

        const data = await response.json();

        if (data.success) {
            const coverLetterContent = document.getElementById('cover-letter-content');
            coverLetterContent.innerHTML = data.coverLetter.replace(/\n/g, '<br>');
            showToast('Cover letter generated!', 'success');
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }

    hideLoading();
}

// ===== Google Sheets Functions =====

async function saveResume() {
    collectFormData();
    showLoading('Saving to Google Sheets...');

    try {
        const response = await fetch(`${API_BASE_URL}/save-resume`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resumeData)
        });

        const data = await response.json();

        if (data.success) {
            showToast(`Resume saved! ID: ${data.resumeId}`, 'success');
            loadSavedResumes();
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }

    hideLoading();
}

async function loadSavedResumes() {
    const container = document.getElementById('saved-resumes-list');
    
    try {
        const response = await fetch(`${API_BASE_URL}/get-resumes`);
        const data = await response.json();

        if (data.success && data.resumes.length > 0) {
            container.innerHTML = data.resumes.map(resume => `
                <div class="resume-card">
                    <div class="resume-card-header">
                        <div class="resume-card-title">${resume.name || 'Unnamed Resume'}</div>
                        <div class="resume-card-date">${new Date(resume.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div class="resume-card-info">
                        <p><i class="fas fa-envelope"></i> ${resume.email || 'No email'}</p>
                        <p><i class="fas fa-id-badge"></i> ID: ${resume.id}</p>
                    </div>
                    <div class="resume-card-actions">
                        <button class="btn-load" onclick="loadResume('${resume.id}')">
                            <i class="fas fa-edit"></i> Load
                        </button>
                        <button class="btn-delete" onclick="deleteResume('${resume.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div class="loading-placeholder">
                    <i class="fas fa-folder-open"></i>
                    <p>No saved resumes found. Create and save your first resume!</p>
                </div>
            `;
        }
    } catch (error) {
        container.innerHTML = `
            <div class="loading-placeholder">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Could not load resumes. Make sure the backend is running and Google Sheets is configured.</p>
            </div>
        `;
    }
}

async function loadResume(resumeId) {
    showLoading('Loading resume...');

    try {
        const response = await fetch(`${API_BASE_URL}/get-resume/${resumeId}`);
        const data = await response.json();

        if (data.success) {
            const savedData = data.resume.data;
            
            // Populate form with saved data
            populateForm(savedData);
            
            resumeData = savedData;
            updatePreview();
            
            switchSection('builder');
            showToast('Resume loaded successfully!', 'success');
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }

    hideLoading();
}

function populateForm(data) {
    // Personal Info
    if (data.personalInfo) {
        document.getElementById('fullName').value = data.personalInfo.name || '';
        document.getElementById('jobTitle').value = data.personalInfo.jobTitle || '';
        document.getElementById('email').value = data.personalInfo.email || '';
        document.getElementById('phone').value = data.personalInfo.phone || '';
        document.getElementById('location').value = data.personalInfo.location || '';
        document.getElementById('linkedin').value = data.personalInfo.linkedin || '';
        document.getElementById('portfolio').value = data.personalInfo.portfolio || '';
    }

    // Skills
    if (data.skills) {
        document.getElementById('technicalSkills').value = data.skills.technical || '';
        document.getElementById('softSkills').value = data.skills.soft || '';
        document.getElementById('languages').value = data.skills.languages || '';
        document.getElementById('certifications').value = data.skills.certifications || '';
    }

    // Summary
    if (data.summary) {
        document.getElementById('professionalSummary').value = data.summary;
    }

    // Note: Experience and Education would need more complex handling
    // to dynamically create entries
}

async function deleteResume(resumeId) {
    if (!confirm('Are you sure you want to delete this resume?')) {
        return;
    }

    showLoading('Deleting resume...');

    try {
        const response = await fetch(`${API_BASE_URL}/delete-resume/${resumeId}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            showToast('Resume deleted successfully!', 'success');
            loadSavedResumes();
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }

    hideLoading();
}

// ===== Export Functions =====

function downloadPDF() {
    collectFormData();
    
    const element = document.getElementById('resume-document');
    const opt = {
        margin: 0.5,
        filename: `${resumeData.personalInfo.name || 'Resume'}_Resume.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    showLoading('Generating PDF...');
    
    html2pdf().set(opt).from(element).save().then(() => {
        hideLoading();
        showToast('PDF downloaded successfully!', 'success');
    });
}

function printResume() {
    window.print();
}

function changeTemplate() {
    const template = document.getElementById('template-select').value;
    currentTemplate = template;
    
    // Update full preview with template class
    const fullPreview = document.getElementById('full-resume-preview');
    fullPreview.className = `full-resume template-${template}`;
    
    // Sync with live preview selector
    const liveSelect = document.getElementById('live-template-select');
    if (liveSelect) {
        liveSelect.value = template;
    }
    
    // Update live preview too
    const livePreview = document.getElementById('resume-document');
    livePreview.className = `resume-document template-${template}`;
    
    renderFullPreview();
    updatePreview();
    showToast(`Template changed to ${getTemplateName(template)}`, 'info');
}

function changeLiveTemplate() {
    const template = document.getElementById('live-template-select').value;
    currentTemplate = template;
    
    // Update live preview with template class
    const livePreview = document.getElementById('resume-document');
    livePreview.className = `resume-document template-${template}`;
    
    // Sync with full preview selector
    const fullSelect = document.getElementById('template-select');
    if (fullSelect) {
        fullSelect.value = template;
    }
    
    // Update full preview too
    const fullPreview = document.getElementById('full-resume-preview');
    if (fullPreview) {
        fullPreview.className = `full-resume template-${template}`;
    }
    
    updatePreview();
    showToast(`Template changed to ${getTemplateName(template)}`, 'info');
}

function getTemplateName(template) {
    const names = {
        'professional': 'Professional',
        'modern': 'Modern',
        'minimal': 'Minimal',
        'executive': 'Executive',
        'creative': 'Creative',
        'tech': 'Tech/Developer',
        'elegant': 'Elegant',
        'compact': 'Compact'
    };
    return names[template] || template;
}

// ===== Utility Functions =====

function showLoading(text = 'Processing...') {
    const overlay = document.getElementById('loading-overlay');
    const loadingText = document.getElementById('loading-text');
    loadingText.textContent = text;
    overlay.style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loading-overlay').style.display = 'none';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="fas ${icons[type]}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}
