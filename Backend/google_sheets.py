from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from google.oauth2 import service_account
import os
from typing import List, Dict, Any

class GoogleSheetsService:
    def __init__(self):
        # Use service account credentials
        SCOPES = ['https://www.googleapis.com/auth/spreadsheets']
        
        # Path to service account JSON file
        SERVICE_ACCOUNT_FILE = os.getenv('GOOGLE_SERVICE_ACCOUNT_FILE', 'service_account.json')
        
        try:
            credentials = service_account.Credentials.from_service_account_file(
                SERVICE_ACCOUNT_FILE, scopes=SCOPES
            )
            self.service = build('sheets', 'v4', credentials=credentials)
        except Exception as e:
            print(f"Error initializing Google Sheets service: {e}")
            self.service = None

    def create_sheet(self, title: str, headers: List[str]) -> str:
        """Create a new Google Sheet with headers"""
        if not self.service:
            return None

        spreadsheet = {
            'properties': {
                'title': title
            },
            'sheets': [{
                'properties': {
                    'title': 'Service Data'
                }
            }]
        }

        try:
            spreadsheet = self.service.spreadsheets().create(body=spreadsheet).execute()
            spreadsheet_id = spreadsheet.get('spreadsheetId')
            
            # Add headers
            range_name = f'Service Data!A1:{chr(ord("A") + len(headers) - 1)}1'
            body = {
                'values': [headers]
            }
            
            self.service.spreadsheets().values().update(
                spreadsheetId=spreadsheet_id,
                range=range_name,
                valueInputOption='RAW',
                body=body
            ).execute()
            
            return f"https://docs.google.com/spreadsheets/d/{spreadsheet_id}/edit"
        except Exception as e:
            print(f"Error creating sheet: {e}")
            return None

    def append_data(self, sheet_url: str, data: List[Any]) -> bool:
        """Append data to existing Google Sheet"""
        if not self.service:
            return False

        try:
            # Extract spreadsheet ID from URL
            spreadsheet_id = sheet_url.split('/d/')[1].split('/edit')[0]
            
            # Find the next empty row
            result = self.service.spreadsheets().values().get(
                spreadsheetId=spreadsheet_id,
                range='Service Data!A:A'
            ).execute()
            
            row_count = len(result.get('values', [])) + 1
            
            # Append data
            range_name = f'Service Data!A{row_count}'
            body = {
                'values': [data]
            }
            
            self.service.spreadsheets().values().append(
                spreadsheetId=spreadsheet_id,
                range=range_name,
                valueInputOption='RAW',
                body=body
            ).execute()
            
            return True
        except Exception as e:
            print(f"Error appending data: {e}")
            return False

    def update_service_with_sheet(self, sheet_url: str, service_data: str) -> bool:
        """Update service with Google Sheet URL and append data"""
        if not self.service:
            return False

        try:
            # Extract spreadsheet ID from URL
            spreadsheet_id = sheet_url.split('/d/')[1].split('/edit')[0]
            
            # Parse service data (assuming comma-separated values)
            data = service_data.split(',')
            
            # Find the next empty row
            result = self.service.spreadsheets().values().get(
                spreadsheetId=spreadsheet_id,
                range='Service Data!A:A'
            ).execute()
            
            row_count = len(result.get('values', [])) + 1
            
            # Append data
            range_name = f'Service Data!A{row_count}'
            body = {
                'values': [data]
            }
            
            self.service.spreadsheets().values().append(
                spreadsheetId=spreadsheet_id,
                range=range_name,
                valueInputOption='RAW',
                body=body
            ).execute()
            
            return True
        except Exception as e:
            print(f"Error updating service with sheet: {e}")
            return False

# Global instance
google_sheets_service = GoogleSheetsService()