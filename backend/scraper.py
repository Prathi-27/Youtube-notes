import sys
import json
import re
import yt_dlp
from youtube_transcript_api import YouTubeTranscriptApi

def get_transcript_via_api(video_id):
    try:
        ytt_api = YouTubeTranscriptApi()
        fetched = ytt_api.fetch(video_id)
        snippets = fetched.snippets if hasattr(fetched, 'snippets') else list(fetched)
        return ' '.join([s.text if hasattr(s, 'text') else s['text'] for s in snippets])
    except Exception:
        return None

def clean_text(text):
    if not text:
        return ""
    # Filter out common promotional lines/social media fluff
    unwanted_patterns = [
        r'https?://\S+',        # Links
        r'www\.\S+',            # Links (no http)
        r'Follow me on:',       # Social media
        r'Subscribe to:',       # Subscriptions
        r'Twitter:',            # Specific platforms
        r'Instagram:',
        r'Facebook:',
        r'Read more:',          # Promotional text
        r'Check out our:',
        r'Join our Discord:',
        r'Support me on Patreon:',
        r'Donate:',
        r'Shop:',
        r'\S+@\S+\.\S+',        # Emails
    ]
    
    cleaned_lines = []
    for line in text.split('\n'):
        line = line.strip()
        is_unwanted = False
        for p in unwanted_patterns:
            if re.search(p, line, re.IGNORECASE):
                is_unwanted = True
                break
        if not is_unwanted and len(line) > 5:
            cleaned_lines.append(line)
            
    return ' '.join(cleaned_lines)

def extract_content_via_ytdlp(video_id):
    ydl_opts = {
        'skip_download': True,
        'quiet': True,
        'no_warnings': True,
        'extract_flat': False,
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(f"https://www.youtube.com/watch?v={video_id}", download=False)
            title = info.get('title', 'Unknown Title')
            description = info.get('description', '')
            chapters = info.get('chapters', [])
            
            # Combine Title + Chapters + Cleaned Description
            chapter_text = ""
            if chapters:
                chapter_list = [c.get('title', '') for c in chapters if c.get('title')]
                if chapter_list:
                    chapter_text = " Chapters: " + " | ".join(chapter_list)
                    
            content = f"{title}.{chapter_text}. {clean_text(description)}"
            return {
                "content": content,
                "type": "metadata",
                "source": "yt-dlp"
            }
    except Exception as e:
        return {"error": f"yt-dlp failed: {str(e)}"}

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No video ID provided"}))
        return

    video_id = sys.argv[1]
    
    # 1. Try official transcript API
    transcript = get_transcript_via_api(video_id)
    
    if transcript:
        print(json.dumps({
            "content": transcript.replace('\n', ' '),
            "type": "transcript",
            "source": "api"
        }))
    else:
        # 2. Fallback to Metadata (Title + Chapters + Cleaned Description)
        metadata = extract_content_via_ytdlp(video_id)
        if "error" in metadata:
            print(json.dumps({"error": f"Failed to retrieve content: {metadata['error']}"}))
        else:
            print(json.dumps(metadata))

if __name__ == "__main__":
    main()
