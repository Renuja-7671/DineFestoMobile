#!/bin/bash

# Script to generate app icons from logo_cover.png for iOS and Android

echo "🎨 Generating app icons from logo_cover.png..."

SOURCE_ICON="src/assets/logo_cover.png"

if [ ! -f "$SOURCE_ICON" ]; then
    echo "❌ Error: $SOURCE_ICON not found!"
    exit 1
fi

# iOS Icons
echo "📱 Generating iOS icons..."
IOS_ICONS_PATH="ios/CustomerApp/Images.xcassets/AppIcon.appiconset"
mkdir -p "$IOS_ICONS_PATH"

# iOS icon sizes
# iPhone
sips -z 40 40     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-20x20@2x.png"
sips -z 60 60     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-20x20@3x.png"
sips -z 58 58     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-29x29@2x.png"
sips -z 87 87     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-29x29@3x.png"
sips -z 80 80     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-40x40@2x.png"
sips -z 120 120   "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-40x40@3x.png"
sips -z 120 120   "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-60x60@2x.png"
sips -z 180 180   "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-60x60@3x.png"

# iPad
sips -z 20 20     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-20x20@1x.png"
sips -z 29 29     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-29x29@1x.png"
sips -z 40 40     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-40x40@1x.png"
sips -z 76 76     "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-76x76@1x.png"
sips -z 152 152   "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-76x76@2x.png"
sips -z 167 167   "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-83.5x83.5@2x.png"

# App Store
sips -z 1024 1024 "$SOURCE_ICON" --out "$IOS_ICONS_PATH/Icon-App-1024x1024@1x.png"

# Create Contents.json for iOS
cat > "$IOS_ICONS_PATH/Contents.json" << 'EOF'
{
  "images": [
    {
      "size": "20x20",
      "idiom": "iphone",
      "filename": "Icon-App-20x20@2x.png",
      "scale": "2x"
    },
    {
      "size": "20x20",
      "idiom": "iphone",
      "filename": "Icon-App-20x20@3x.png",
      "scale": "3x"
    },
    {
      "size": "29x29",
      "idiom": "iphone",
      "filename": "Icon-App-29x29@2x.png",
      "scale": "2x"
    },
    {
      "size": "29x29",
      "idiom": "iphone",
      "filename": "Icon-App-29x29@3x.png",
      "scale": "3x"
    },
    {
      "size": "40x40",
      "idiom": "iphone",
      "filename": "Icon-App-40x40@2x.png",
      "scale": "2x"
    },
    {
      "size": "40x40",
      "idiom": "iphone",
      "filename": "Icon-App-40x40@3x.png",
      "scale": "3x"
    },
    {
      "size": "60x60",
      "idiom": "iphone",
      "filename": "Icon-App-60x60@2x.png",
      "scale": "2x"
    },
    {
      "size": "60x60",
      "idiom": "iphone",
      "filename": "Icon-App-60x60@3x.png",
      "scale": "3x"
    },
    {
      "size": "20x20",
      "idiom": "ipad",
      "filename": "Icon-App-20x20@1x.png",
      "scale": "1x"
    },
    {
      "size": "20x20",
      "idiom": "ipad",
      "filename": "Icon-App-20x20@2x.png",
      "scale": "2x"
    },
    {
      "size": "29x29",
      "idiom": "ipad",
      "filename": "Icon-App-29x29@1x.png",
      "scale": "1x"
    },
    {
      "size": "29x29",
      "idiom": "ipad",
      "filename": "Icon-App-29x29@2x.png",
      "scale": "2x"
    },
    {
      "size": "40x40",
      "idiom": "ipad",
      "filename": "Icon-App-40x40@1x.png",
      "scale": "1x"
    },
    {
      "size": "40x40",
      "idiom": "ipad",
      "filename": "Icon-App-40x40@2x.png",
      "scale": "2x"
    },
    {
      "size": "76x76",
      "idiom": "ipad",
      "filename": "Icon-App-76x76@1x.png",
      "scale": "1x"
    },
    {
      "size": "76x76",
      "idiom": "ipad",
      "filename": "Icon-App-76x76@2x.png",
      "scale": "2x"
    },
    {
      "size": "83.5x83.5",
      "idiom": "ipad",
      "filename": "Icon-App-83.5x83.5@2x.png",
      "scale": "2x"
    },
    {
      "size": "1024x1024",
      "idiom": "ios-marketing",
      "filename": "Icon-App-1024x1024@1x.png",
      "scale": "1x"
    }
  ],
  "info": {
    "version": 1,
    "author": "xcode"
  }
}
EOF

# Android Icons
echo "🤖 Generating Android icons..."
ANDROID_RES_PATH="android/app/src/main/res"

# Android mipmap sizes
sips -z 48 48     "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-mdpi/ic_launcher.png"
sips -z 72 72     "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-hdpi/ic_launcher.png"
sips -z 96 96     "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-xhdpi/ic_launcher.png"
sips -z 144 144   "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-xxhdpi/ic_launcher.png"
sips -z 192 192   "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-xxxhdpi/ic_launcher.png"

# Round icons (same sizes)
sips -z 48 48     "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-mdpi/ic_launcher_round.png"
sips -z 72 72     "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-hdpi/ic_launcher_round.png"
sips -z 96 96     "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-xhdpi/ic_launcher_round.png"
sips -z 144 144   "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-xxhdpi/ic_launcher_round.png"
sips -z 192 192   "$SOURCE_ICON" --out "$ANDROID_RES_PATH/mipmap-xxxhdpi/ic_launcher_round.png"

echo "✅ Icon generation complete!"
echo ""
echo "📋 Next steps:"
echo "1. For iOS: Clean build folder in Xcode (Cmd+Shift+K) and rebuild"
echo "2. For Android: Run './gradlew clean' in android folder and rebuild"
echo "3. The app icon will now show on your device home screen!"
