import subprocess
import json
import os
import datetime
import sys

# Ensure we can import from the verify path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import farcaster_skill

def main():
    # Determine the path to get_base_tvl.py relative to this script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    get_tvl_script = os.path.join(script_dir, 'get_base_tvl.py')

    try:
        # Run get_base_tvl.py and capture its output
        result = subprocess.run(['python3', get_tvl_script], capture_output=True, text=True, check=True)
        tvl_data = json.loads(result.stdout)

        # Get the latest TVL
        if tvl_data:
            latest_tvl_entry = tvl_data[-1]
            tvl_value = latest_tvl_entry['tvl']
            tvl_date = datetime.datetime.fromtimestamp(latest_tvl_entry['date']).strftime('%Y-%m-%d')
            
            # Format the message (Knowledge Broker Style)
            message = f"𝗕𝗔𝗦𝗘 𝗖𝗛𝗔𝗜𝗡 𝗗𝗔𝗜𝗟𝗬 𝗦𝗧𝗔𝗧𝗦 📊\n\nDate: {tvl_date}\nTVL: ${tvl_value:,.2f}\n\nThe foundation is solid. Capital is flowing into the Base ecosystem as L2 dominance continues to scale.\n\n#BaseChain #TVL #OnChainData"
            print(f"Prepared Message: {message}")
            
            # Use the Farcaster Skill to post
            image_url = "https://ubuntu-4gb-hel1-2.taile7f3c8.ts.net/public/gemini_insight.jpg"
            report_url = "https://ubuntu-4gb-hel1-2.taile7f3c8.ts.net/full-report"
            response = farcaster_skill.send_farcaster_summary(message, image_url=image_url, report_url=report_url)
            
            if "error" in response:
                print(f"Error posting to Farcaster: {response['error']}")
            else:
                print(f"Farcaster Post Successful: {response}")
        else:
            print("Could not retrieve Base Chain TVL data.")

    except subprocess.CalledProcessError as e:
        print(f"Error running TVL script: {e.stderr}")
    except json.JSONDecodeError:
        print(f"Error parsing TVL data: {result.stdout}")
    except Exception as e:
        print(f"An unexpected error occurred: {e}")

if __name__ == "__main__":
    main()
