# Accessible Web Transformer

A comprehensive Chrome extension that transforms websites to improve accessibility for users with disabilities. Provides quick, intuitive tools for dyslexia support, visual impairments, color blindness assistance, and text-to-speech functionality.

![Accessible Web Transformer](https://img.shields.io/badge/Chrome-Extension-blue)
![Version](https://img.shields.io/badge/Version-0.1.0-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 📹 Demo Video

Watch the full demo: [Accessible Web Transformer Demo](https://youtu.be/j7_z30eJoWE)

## ✨ Features

### 🖊️ Text & Reading Support
- **Dyslexic Font**: Switch to OpenDyslexic font with improved letter spacing and line height
- **High Contrast Mode**: Intelligent high contrast that preserves layout while ensuring readability
- **Text Size Control**: Smooth zoom controls (60% to 200%) with slider and +/- buttons

### 🌈 Color Vision Assistance
- **Color Blind Support**: Multiple assistance types for different color blindness:
  - General enhancement for all types
  - Protanopia (red-green deficiency)
  - Deuteranopia (red-green deficiency)
  - Tritanopia (blue-yellow deficiency)
- **Smart Filtering**: Applies enhancements without breaking website layouts

### 🔊 Audio Features
- **Text-to-Speech**: Read selected text or page content aloud
- **Speed Control**: Adjustable TTS rate (0.5x to 2.0x speed)
- **Stop/Resume**: Full control over audio playback

### 🛠️ Advanced Tools
- **Reader Mode**: Distraction-free reading experience in a new tab
- **Per-Site Preferences**: Save settings for individual websites
- **Global Settings**: Apply preferences to all websites
- **Keyboard Shortcut**: Quick access with Ctrl+Shift+Y

## 🚀 Installation

### Chrome/Edge Installation
1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the project folder
5. The extension will appear in your extensions list

### Firefox Installation (Coming Soon)
Firefox support planned for future release.

## 📖 Usage

### Basic Usage
1. Click the extension icon in your browser toolbar
2. Use the organized sections to access different features:
   - **Text & Reading**: Font and contrast controls
   - **Color Vision**: Color blindness assistance
   - **Audio**: Text-to-speech controls
   - **Tools**: Reader mode and advanced features

### Keyboard Shortcuts
- **Ctrl+Shift+Y**: Open extension popup

### Feature Details

#### Dyslexic Font
- Switches to OpenDyslexic font family
- Increases letter spacing by 0.02em
- Improves line height to 1.6 for better readability

#### High Contrast Mode
- Applies dark theme with white text
- Preserves website layout and functionality
- Smart handling of images, buttons, and interactive elements
- Maintains proper contrast ratios for accessibility

#### Color Blind Assistance
- **General Enhancement**: Improves overall color contrast
- **Red-Green Types**: Enhances red-green color differences
- **Blue-Yellow Type**: Improves blue-yellow distinctions
- Applies filters selectively to avoid layout disruption

#### Text-to-Speech
- Click "Read selection" to speak highlighted text
- Adjust speed using the slider (0.5x to 2.0x)
- Use "Stop" to halt playback
- Automatically detects page language

#### Reader Mode
- Extracts main article content
- Removes distractions (ads, navigation, sidebars)
- Opens in clean, readable format in new tab
- Preserves article structure and images

## 🔧 Technical Details

### Architecture
- **Manifest V3**: Modern Chrome extension standard
- **Content Scripts**: Inject accessibility features into web pages
- **Background Service Worker**: Handles extension lifecycle
- **Storage API**: Persists user preferences

### File Structure
```
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality
├── popup.css             # Popup styling
├── options.html          # Settings page (future)
├── options.js            # Settings functionality (future)
├── background.js         # Background service worker
├── reader.html           # Reader mode interface
├── content-scripts/      # Content script directory
│   ├── accessibility.css # Accessibility styles
│   ├── injectStyles.js   # Style injection logic
│   ├── readability.bundle.js # Reader mode parser
│   ├── applyPrefs.js     # Preference application
│   ├── tts.js           # Text-to-speech functionality
│   └── selectionSaver.js # Text selection persistence
├── fonts/               # Font assets
└── icons/               # Extension icons
```

### Browser Permissions
- `storage`: Save user preferences
- `scripting`: Inject content scripts
- `activeTab`: Access current tab
- `tabs`: Manage tabs for reader mode
- `host_permissions`: All URLs for broad compatibility

## 🎨 Customization

### Per-Site vs Global Settings
- **Per-Site**: Settings saved individually for each website
- **Global**: Apply same settings to all websites
- Toggle using "Apply to all sites" button

### Color Blind Types
Choose the appropriate assistance type based on your needs:
- **General Enhancement**: Good starting point for most users
- **Specific Types**: Choose based on diagnosed color blindness type

## 🐛 Known Issues & Limitations

- Some websites with aggressive CSS may override extension styles
- Reader mode works best with article-style content
- TTS quality depends on system speech synthesis
- Firefox support not yet available

## 🔮 Future Enhancements

- [ ] OCR (Optical Character Recognition) for images
- [ ] Advanced color blindness simulation options
- [ ] Custom font upload support
- [ ] Reading progress tracking
- [ ] Export/import settings
- [ ] Firefox compatibility
- [ ] Mobile browser support

## 🤝 Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Development Setup
```bash
# Clone the repository
git clone https://github.com/yourusername/accessible-web-transformer.git

# Make changes to files
# Test in Chrome developer mode

# Submit pull request
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenDyslexic Font**: Used for dyslexia support
- **Mozilla Readability**: Powers the reader mode functionality
- **Web Speech API**: Provides text-to-speech capabilities

## 📞 Support

If you encounter issues or have suggestions:

1. Check the [Issues](https://github.com/yourusername/accessible-web-transformer/issues) page
2. Create a new issue with detailed information
3. Include browser version and steps to reproduce

---

**Making the web accessible for everyone, one click at a time.** 🌟