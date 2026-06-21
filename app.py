from flask import Flask, request, jsonify
from PIL import Image
import torch
import os
from torchvision import transforms
from model.model import load_model
import uuid
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

model = load_model("model/skin_cancer_resnet18.pt")
model.eval()

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

CLASS_NAMES = [
    "nv (Melanocytic nevi)",
    "mel (Melanoma)",
    "bkl (Benign keratosis)",
    "bcc (Basal cell carcinoma)",
    "akiec (Actinic keratoses)",
    "vasc (Vascular lesions)",
    "df (Dermatofibroma)"
]

@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]

    # ✅ create unique temp filename
    filename = f"{uuid.uuid4().hex}.jpg"
    filepath = os.path.join(UPLOAD_FOLDER, filename)

    try:
        # save image temporarily
        file.save(filepath)

        image = Image.open(filepath).convert("RGB")
        image = transform(image).unsqueeze(0)

        with torch.no_grad():
            outputs = model(image)
            probs = torch.softmax(outputs, dim=1)
            pred = torch.argmax(probs, dim=1).item()
            confidence = probs[0][pred].item()

        return jsonify({
            "prediction": str(CLASS_NAMES[pred]),
            "confidence": round(confidence * 100, 2)
        })

    finally:
        # 🧹 DELETE IMAGE no matter what
        if os.path.exists(filepath):
            os.remove(filepath)

if __name__ == "__main__":
    app.run(debug=True)