# Graph Digitizer

A web-based tool to extract numerical data from graph images. Upload any graph image, calibrate the axes, and click on data points to digitize them into a CSV file.

## 🌐 Live Demo

**[Try it here: https://swastika0710.github.io/graph-digitizer/](https://swastika0710.github.io/graph-digitizer/)**

## ✨ Features

- **Upload any graph image** (PNG, JPG, etc.)
- **4-point calibration system** for accurate X and Y axis mapping
- **Click to digitize** data points from your graph
- **Zoom & Pan** for precise point selection
- **Export to CSV** for use in Excel, Python, R, etc.
- **Real-time preview** of collected data points
- **Visual markers** showing calibration and data points

## 🚀 How to Use

1. **Upload Graph**: Click "Upload Image" and select your graph
2. **Calibrate X-axis**: 
   - Click on the minimum X value point
   - Click on the maximum X value point
   - Enter the actual X-axis values
3. **Calibrate Y-axis**:
   - Click on the minimum Y value point
   - Click on the maximum Y value point
   - Enter the actual Y-axis values
4. **Digitize**: Click on data points in your graph
5. **Export**: Download your data as a CSV file

## 💡 Tips

- Use **Shift + Drag** to pan around the image
- Use **Zoom In/Out** buttons for precise clicking
- Calibrate on clear, visible axis points for best accuracy

## 🛠️ Tech Stack

- **React** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **HTML5 Canvas** - Image rendering and point marking
- **Lucide React** - Icons

## 📦 Installation & Local Development
```bash
# Clone the repository
git clone https://github.com/Swastika0710/graph-digitizer.git

# Navigate to project directory
cd graph-digitizer

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:5173/](http://localhost:5173/) in your browser.

## 🏗️ Build for Production
```bash
npm run build
```

## 🚀 Deploy to GitHub Pages
```bash
npm run deploy
```

## 📝 Use Cases

- Extracting data from published research papers
- Digitizing hand-drawn graphs
- Converting old printed graphs to digital data
- Data recovery from image-only sources
- Reverse engineering plots for analysis

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📄 License

MIT License - feel free to use this project for any purpose.

## 👤 Author

**Swastika**
- GitHub: [@Swastika0710](https://github.com/Swastika0710)

## 🙏 Acknowledgments

Built with modern web technologies to make data extraction from graphs simple and accessible.

---

⭐ If you find this useful, please give it a star on GitHub!