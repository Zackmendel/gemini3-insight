---
name: dune-data
description: Fetches Base blockchain daily stats from Dune Analytics using a specific query ID. Use when the user needs daily statistics or analysis data for the Base blockchain.
---

# Dune Data Skill

This skill retrieves the latest execution results for a specific Dune Analytics query (ID: 6672017), which provides daily statistics for the Base blockchain.

## Scripts

- `scripts/get_dune_data.py`: Fetches the query results from the Dune API and prints them as JSON.

## Configuration

The script uses a hardcoded Query ID (`6672017`) and API Key. In a production environment, the API Key should ideally be moved to an environment variable.

## Usage

To use this skill, run the python script:

```bash
python3 dune-data/scripts/get_dune_data.py
```
