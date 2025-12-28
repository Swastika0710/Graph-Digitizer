import React, { useState, useRef, useEffect } from 'react';
import { Upload, Download, Trash2, ZoomIn, ZoomOut } from 'lucide-react';

export default function GraphDigitizer() {
  const [image, setImage] = useState(null);
  const [points, setPoints] = useState([]);
  const [calibration, setCalibration] = useState({
    x1: null, y1: null, x2: null, y2: null,
    x3: null, y3: null, x4: null, y4: null,
    xMin: '', xMax: '', yMin: '', yMax: ''
  });
  const [calibrationStep, setCalibrationStep] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    drawCanvas();
  }, [image, points, calibration, zoom, pan]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          setImage(img);
          setPoints([]);
          setCalibration({
            x1: null, y1: null, x2: null, y2: null,
            x3: null, y3: null, x4: null, y4: null,
            xMin: '', xMax: '', yMin: '', yMax: ''
          });
          setCalibrationStep(0);
          setZoom(1);
          setPan({ x: 0, y: 0 });
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (image) {
      ctx.save();
      ctx.translate(pan.x, pan.y);
      ctx.scale(zoom, zoom);
      ctx.drawImage(image, 0, 0, canvas.width / zoom, canvas.height / zoom);
      ctx.restore();

      // Draw calibration points
      ctx.fillStyle = 'red';
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      
      if (calibration.x1 !== null) {
        const x = calibration.x1 * zoom + pan.x;
        const y = calibration.y1 * zoom + pan.y;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'white';
        ctx.font = '12px sans-serif';
        ctx.fillText('X-min', x + 10, y - 10);
      }
      
      if (calibration.x2 !== null) {
        const x = calibration.x2 * zoom + pan.x;
        const y = calibration.y2 * zoom + pan.y;
        ctx.fillStyle = 'red';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'white';
        ctx.fillText('X-max', x + 10, y - 10);
      }

      if (calibration.x3 !== null) {
        const x = calibration.x3 * zoom + pan.x;
        const y = calibration.y3 * zoom + pan.y;
        ctx.fillStyle = 'red';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'white';
        ctx.fillText('Y-min', x + 10, y + 20);
      }
      
      if (calibration.x4 !== null) {
        const x = calibration.x4 * zoom + pan.x;
        const y = calibration.y4 * zoom + pan.y;
        ctx.fillStyle = 'red';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'white';
        ctx.fillText('Y-max', x + 10, y + 20);
      }

      // Draw data points
      ctx.fillStyle = 'blue';
      points.forEach((point, index) => {
        const x = point.canvasX * zoom + pan.x;
        const y = point.canvasY * zoom + pan.y;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.font = '10px sans-serif';
        ctx.fillText(`${index + 1}`, x + 8, y - 8);
        ctx.fillStyle = 'blue';
      });
    }
  };

  const handleCanvasClick = (e) => {
    if (isPanning) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const canvasX = (e.clientX - rect.left - pan.x) / zoom;
    const canvasY = (e.clientY - rect.top - pan.y) / zoom;

    if (calibrationStep < 7) {
      // Calibration mode
      if (calibrationStep === 0) {
        setCalibration(prev => ({ ...prev, x1: canvasX, y1: canvasY }));
        setCalibrationStep(1);
      } else if (calibrationStep === 1) {
        setCalibration(prev => ({ ...prev, x2: canvasX, y2: canvasY }));
        setCalibrationStep(2);
      } else if (calibrationStep === 3) {
        // After X-axis values submitted, first Y click
        setCalibration(prev => ({ ...prev, x3: canvasX, y3: canvasY }));
        setCalibrationStep(4);
      } else if (calibrationStep === 4) {
        setCalibration(prev => ({ ...prev, x4: canvasX, y4: canvasY }));
        setCalibrationStep(5);
      }
    } else {
      // Data point mode
      const realX = interpolate(canvasX, calibration.x1, calibration.x2, 
                                parseFloat(calibration.xMin), parseFloat(calibration.xMax));
      const realY = interpolate(canvasY, calibration.y3, calibration.y4, 
                                parseFloat(calibration.yMin), parseFloat(calibration.yMax));
      
      setPoints([...points, { canvasX, canvasY, realX, realY }]);
    }
  };

  const handleMouseDown = (e) => {
    if (e.button === 0 && e.shiftKey) {
      setIsPanning(true);
      setLastPanPoint({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e) => {
    if (isPanning) {
      const dx = e.clientX - lastPanPoint.x;
      const dy = e.clientY - lastPanPoint.y;
      setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      setLastPanPoint({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const interpolate = (value, min1, max1, min2, max2) => {
    return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
  };

  const handleCalibrationSubmit = () => {
    if (calibration.xMin && calibration.xMax && calibration.yMin && calibration.yMax) {
      setCalibrationStep(7);
    }
  };

  const handleXAxisSubmit = () => {
    if (calibration.xMin && calibration.xMax) {
      setCalibrationStep(3);
    }
  };

  const exportData = () => {
    const csv = 'X,Y\n' + points.map(p => `${p.realX.toFixed(6)},${p.realY.toFixed(6)}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'graph_data.csv';
    a.click();
  };

  const resetCalibration = () => {
    setCalibration({
      x1: null, y1: null, x2: null, y2: null,
      x3: null, y3: null, x4: null, y4: null,
      xMin: '', xMax: '', yMin: '', yMax: ''
    });
    setCalibrationStep(0);
    setPoints([]);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Graph Digitizer</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1 space-y-4">
            {/* Upload Section */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h2 className="text-xl font-semibold mb-4">1. Upload Graph</h2>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current.click()}
                className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded flex items-center justify-center gap-2"
              >
                <Upload size={20} />
                Upload Image
              </button>
            </div>

            {/* Calibration Section */}
            {image && (
              <div className="bg-gray-800 rounded-lg p-4">
                <h2 className="text-xl font-semibold mb-4">2. Calibrate Axes</h2>
                
                {calibrationStep === 0 && (
                  <p className="text-sm text-gray-300 mb-3">Click on the minimum X value on your graph</p>
                )}
                {calibrationStep === 1 && (
                  <p className="text-sm text-gray-300 mb-3">Click on the maximum X value on your graph</p>
                )}
                {calibrationStep === 2 && (
                  <p className="text-sm text-gray-300 mb-3">Enter the X-axis values below</p>
                )}
                {calibrationStep === 3 && (
                  <p className="text-sm text-gray-300 mb-3">Click on the minimum Y value on your graph</p>
                )}
                {calibrationStep === 4 && (
                  <p className="text-sm text-gray-300 mb-3">Click on the maximum Y value on your graph</p>
                )}
                {calibrationStep === 5 && (
                  <p className="text-sm text-gray-300 mb-3">Enter the Y-axis values below</p>
                )}
                {(calibrationStep === 2 || calibrationStep === 5) && (
                  <div className="space-y-3">
                    {calibrationStep >= 2 && (
                      <>
                        <div>
                          <label className="text-sm">X-axis minimum value:</label>
                          <input
                            type="number"
                            value={calibration.xMin}
                            onChange={(e) => setCalibration(prev => ({ ...prev, xMin: e.target.value }))}
                            className="w-full bg-gray-700 rounded px-3 py-2 mt-1"
                            step="any"
                          />
                        </div>
                        <div>
                          <label className="text-sm">X-axis maximum value:</label>
                          <input
                            type="number"
                            value={calibration.xMax}
                            onChange={(e) => setCalibration(prev => ({ ...prev, xMax: e.target.value }))}
                            className="w-full bg-gray-700 rounded px-3 py-2 mt-1"
                            step="any"
                          />
                        </div>
                      </>
                    )}
                    {calibrationStep === 2 && (
                      <button
                        onClick={handleXAxisSubmit}
                        className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded disabled:bg-gray-600 disabled:cursor-not-allowed"
                        disabled={!calibration.xMin || !calibration.xMax}
                      >
                        Next: Calibrate Y-axis
                      </button>
                    )}
                    {calibrationStep >= 5 && (
                      <>
                        <div>
                          <label className="text-sm">Y-axis minimum value:</label>
                          <input
                            type="number"
                            value={calibration.yMin}
                            onChange={(e) => setCalibration(prev => ({ ...prev, yMin: e.target.value }))}
                            className="w-full bg-gray-700 rounded px-3 py-2 mt-1"
                            step="any"
                          />
                        </div>
                        <div>
                          <label className="text-sm">Y-axis maximum value:</label>
                          <input
                            type="number"
                            value={calibration.yMax}
                            onChange={(e) => setCalibration(prev => ({ ...prev, yMax: e.target.value }))}
                            className="w-full bg-gray-700 rounded px-3 py-2 mt-1"
                            step="any"
                          />
                        </div>
                      </>
                    )}
                    {calibrationStep === 5 && (
                      <button
                        onClick={handleCalibrationSubmit}
                        className="w-full bg-green-600 hover:bg-green-700 px-4 py-2 rounded disabled:bg-gray-600 disabled:cursor-not-allowed"
                        disabled={!calibration.yMin || !calibration.yMax}
                      >
                        Start Digitizing
                      </button>
                    )}
                  </div>
                )}
                
                {calibrationStep >= 7 && (
                  <button
                    onClick={resetCalibration}
                    className="w-full bg-red-600 hover:bg-red-700 px-4 py-2 rounded flex items-center justify-center gap-2 mt-3"
                  >
                    <Trash2 size={16} />
                    Reset Calibration
                  </button>
                )}
              </div>
            )}

            {/* Data Points Section */}
            {calibrationStep >= 7 && (
              <div className="bg-gray-800 rounded-lg p-4">
                <h2 className="text-xl font-semibold mb-4">3. Click Data Points</h2>
                <p className="text-sm text-gray-300 mb-4">
                  Click on data points in your graph. Hold Shift and drag to pan.
                </p>
                
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => setZoom(z => Math.min(z + 0.5, 5))}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded flex items-center justify-center gap-2"
                  >
                    <ZoomIn size={16} />
                    Zoom In
                  </button>
                  <button
                    onClick={() => setZoom(z => Math.max(z - 0.5, 0.5))}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded flex items-center justify-center gap-2"
                  >
                    <ZoomOut size={16} />
                    Zoom Out
                  </button>
                </div>

                <p className="text-sm mb-2">Points collected: {points.length}</p>
                
                {points.length > 0 && (
                  <>
                    <button
                      onClick={() => setPoints([])}
                      className="w-full bg-red-600 hover:bg-red-700 px-4 py-2 rounded flex items-center justify-center gap-2 mb-2"
                    >
                      <Trash2 size={16} />
                      Clear Points
                    </button>
                    <button
                      onClick={exportData}
                      className="w-full bg-green-600 hover:bg-green-700 px-4 py-2 rounded flex items-center justify-center gap-2"
                    >
                      <Download size={16} />
                      Export CSV
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right Panel - Canvas */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-lg p-4">
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                onClick={handleCanvasClick}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className="w-full border border-gray-700 rounded cursor-crosshair"
                style={{ cursor: isPanning ? 'grabbing' : (calibrationStep >= 7 ? 'crosshair' : 'default') }}
              />
              <p className="text-xs text-gray-400 mt-2">
                {isPanning ? 'Panning...' : 'Hold Shift and drag to pan'}
              </p>
            </div>

            {/* Data Table */}
            {points.length > 0 && (
              <div className="bg-gray-800 rounded-lg p-4 mt-4">
                <h3 className="text-lg font-semibold mb-3">Digitized Data</h3>
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-700 sticky top-0">
                      <tr>
                        <th className="px-3 py-2 text-left">#</th>
                        <th className="px-3 py-2 text-left">X</th>
                        <th className="px-3 py-2 text-left">Y</th>
                      </tr>
                    </thead>
                    <tbody>
                      {points.map((point, index) => (
                        <tr key={index} className="border-t border-gray-700">
                          <td className="px-3 py-2">{index + 1}</td>
                          <td className="px-3 py-2">{point.realX.toFixed(4)}</td>
                          <td className="px-3 py-2">{point.realY.toFixed(4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}