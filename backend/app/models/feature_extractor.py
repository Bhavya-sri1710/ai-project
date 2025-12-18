import re
from urllib.parse import urlparse
import tldextract

def get_lexical_features(url: str):
    """
    Extracts lexical features from a URL, matching the training data.
    """
    try:
        parsed_url = urlparse(url)
        ext = tldextract.extract(url)

        # Calculate features from the URL
        features = {
            'URLLength': len(url),
            'DomainLength': len(parsed_url.netloc),
            'NoOfSubDomain': url.count('.') - 1 if parsed_url.netloc else 0,
            'TLDLength': len(ext.suffix),
            'NoOfLettersInURL': sum(c.isalpha() for c in url),
            'LetterRatioInURL': sum(c.isalpha() for c in url) / len(url) if len(url) > 0 else 0,
            'NoOfDegitsInURL': sum(c.isdigit() for c in url),
            'DegitRatioInURL': sum(c.isdigit() for c in url) / len(url) if len(url) > 0 else 0,
            'NoOfEqualsInURL': url.count('='),
            'NoOfQMarkInURL': url.count('?'),
            'NoOfAmpersandInURL': url.count('&'),
            'NoOfOtherSpecialCharsInURL': sum(1 for c in url if not c.isalnum() and c not in ['.', '/', ':', '?', '=', '&']),
            'SpacialCharRatioInURL': sum(1 for c in url if not c.isalnum() and c not in ['.', '/', ':', '?', '=', '&']) / len(url) if len(url) > 0 else 0,
            'IsHTTPS': 1 if parsed_url.scheme == 'https' else 0,
        }
    except Exception:
        # Fallback for invalid URLs
        features = {
            'URLLength': 0, 'DomainLength': 0, 'NoOfSubDomain': 0, 'TLDLength': 0,
            'NoOfLettersInURL': 0, 'LetterRatioInURL': 0, 'NoOfDegitsInURL': 0,
            'DegitRatioInURL': 0, 'NoOfEqualsInURL': 0, 'NoOfQMarkInURL': 0,
            'NoOfAmpersandInURL': 0, 'NoOfOtherSpecialCharsInURL': 0,
            'SpacialCharRatioInURL': 0, 'IsHTTPS': 0,
        }

    return features