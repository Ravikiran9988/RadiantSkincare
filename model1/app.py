from flask import Flask, request, jsonify, render_template, redirect, make_response
from flask_socketio import SocketIO
from flask_cors import CORS
from werkzeug.utils import secure_filename
import torch
import torch.nn as nn
from torchvision import transforms, models
from PIL import Image
import os
import uuid

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('FLASK_SECRET_KEY') or os.urandom(24)
app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get('CORS_ORIGINS', 'http://localhost:5173,http://localhost:5000').split(',')
    if origin.strip()
]
CORS(app, origins=ALLOWED_ORIGINS)
socketio = SocketIO(app, cors_allowed_origins=ALLOWED_ORIGINS)

ALLOWED_EXTENSIONS = {'.png', '.jpg', '.jpeg', '.webp'}

num_classes = 23
model = models.resnet50(pretrained=False)
model.fc = nn.Linear(model.fc.in_features, num_classes)
model_path = os.path.join(os.path.dirname(__file__), 'models', 'skin_disease_model.pth')
model.load_state_dict(torch.load(model_path, map_location=torch.device('cpu')))
model.eval()

transform = transforms.Compose([
    transforms.Resize((150, 150)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

class_labels = {
    0: 'Acne and Rosacea',
    1: 'Actinic Keratosis Basal Cell Carcinoma and other Malignant Lesions',
    2: 'Atopic Dermatitis',
    3: 'Bullous Disease',
    4: 'Cellulitis Impetigo and other Bacterial Infections',
    5: 'Eczema',
    6: 'Exanthems and Drug Eruptions',
    7: 'Hair Loss Alopecia and other Hair Diseases',
    8: 'Herpes HPV and other STDs',
    9: 'Light Diseases and Disorders of Pigmentation',
    10: 'Lupus and other Connective Tissue diseases',
    11: 'Melanoma Skin Cancer Nevi and Moles',
    12: 'Nail Fungus and other Nail Disease',
    13: 'Poison Ivy and other Contact Dermatitis',
    14: 'Psoriasis Lichen Planus and related diseases',
    15: 'Scabies Lyme Disease and other Infestations and Bites',
    16: 'Seborrheic Keratoses and other Benign Tumors',
    17: 'Systemic Disease',
    18: 'Tinea Ringworm Candidiasis and other Fungal Infections',
    19: 'Urticaria Hives',
    20: 'Vascular Tumors',
    21: 'Vasculitis',
    22: 'Warts Molluscum and other Viral Infections'
}


def is_allowed_file(filename):
    ext = os.path.splitext(filename or '')[1].lower()
    return ext in ALLOWED_EXTENSIONS


def predict_skin_disease(image_path):
    img = Image.open(image_path).convert('RGB')
    tensor = transform(img).unsqueeze(0)
    with torch.no_grad():
        outputs = model(tensor)
        probs = torch.softmax(outputs, dim=1)
        top_prob, predicted = torch.max(probs, 1)
    label = class_labels[predicted.item()]
    confidence = round(float(top_prob.item()) * 100.0, 1)
    return label, confidence


@app.route('/api/submit', methods=['POST'])
def submit_from_react():
    if 'image' not in request.files:
        return jsonify({'error': 'No image uploaded'}), 400

    file = request.files['image']
    if not file or not file.filename:
        return jsonify({'error': 'Empty filename'}), 400

    if not is_allowed_file(file.filename):
        return jsonify({'error': 'Invalid image format. Use .png, .jpg, .jpeg, or .webp'}), 400

    skin_issues = (request.form.get('skinIssues') or '').strip()

    upload_dir = os.path.join(os.path.dirname(__file__), 'uploads')
    os.makedirs(upload_dir, exist_ok=True)
    safe_name = secure_filename(file.filename)
    ext = os.path.splitext(safe_name)[1].lower() or '.jpg'
    filepath = os.path.join(upload_dir, f"{uuid.uuid4().hex}{ext}")

    try:
        file.save(filepath)
        label, confidence = predict_skin_disease(filepath)
    except Exception:
        return jsonify({'error': 'Failed to process image'}), 400
    finally:
        if os.path.exists(filepath):
            try:
                os.remove(filepath)
            except OSError:
                pass

    disease_message = f"AI screening detected visual features associated with {label}."
    if skin_issues:
        disease_message += f" Reported issues: {skin_issues}."

    return jsonify({
        'message': 'Analysis complete.',
        'prediction_label': label,
        'confidence': confidence,
        'disease': disease_message,
        'disclaimer': 'AI screening is informational only and is not a medical diagnosis.'
    })


@app.route('/', methods=['GET', 'POST'])
def upload_file():
    if request.method == 'POST':
        if 'file' not in request.files:
            return redirect(request.url)
        file = request.files['file']
        if not file or not file.filename or not is_allowed_file(file.filename):
            return redirect(request.url)
        upload_dir = os.path.join(os.path.dirname(__file__), 'uploads')
        os.makedirs(upload_dir, exist_ok=True)
        ext = os.path.splitext(secure_filename(file.filename))[1].lower() or '.jpg'
        file_path = os.path.join(upload_dir, f"{uuid.uuid4().hex}{ext}")
        try:
            file.save(file_path)
            label, _confidence = predict_skin_disease(file_path)
            return render_template('result.html', prediction=label)
        finally:
            if os.path.exists(file_path):
                try:
                    os.remove(file_path)
                except OSError:
                    pass
    return render_template('upload.html')


@app.route('/favicon.ico')
def favicon():
    return make_response('', 204)


@socketio.on('connect')
def handle_connect():
    pass


@socketio.on('disconnect')
def handle_disconnect():
    pass


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5003))
    socketio.run(app, debug=False, port=port)
