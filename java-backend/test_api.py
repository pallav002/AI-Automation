import urllib.request
import json
import urllib.error

def main():
    url = "http://localhost:8000/api/auth/login"
    payload = {
        "username": "superadmin",
        "password": "adminpassword"
    }
    data = json.dumps(payload).encode('utf-8')
    
    req = urllib.request.Request(
        url,
        data=data,
        headers={'Content-Type': 'application/json'}
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            status = response.getcode()
            body = response.read().decode('utf-8')
            print(f"Success! Status: {status}")
            print(f"Body: {body}")
    except urllib.error.HTTPError as e:
        status = e.code
        body = e.read().decode('utf-8')
        print(f"HTTP Error! Status: {status}")
        print(f"Body: {body}")
    except Exception as e:
        print(f"Network / Connection Error: {e}")

if __name__ == '__main__':
    main()
