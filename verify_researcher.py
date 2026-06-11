import os
import sys

# Fix path to allow importing from utils
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from utils.agent_system import Supervisor, BaseAgent, OllamaClient

def run_tests():
    print("=== RUNNING MULTI-AGENT RESEARCH SYSTEM TESTS ===")

    # 1. Test Agent Class structures
    print("\n[Test 1] Testing Agent Base Class and token tracking...")
    try:
        agent = BaseAgent("Test Agent", "You are an agent.")
        agent.tokens_consumed = 150
        print(f"  - Agent name: {agent.name}")
        print(f"  - Initial tokens: {agent.tokens_consumed}")
        if agent.name != "Test Agent" or agent.tokens_consumed != 150:
            raise AssertionError("Agent base properties not set correctly.")
        print("[OK] Agent base class initialized correctly.")
    except Exception as e:
        print(f"[FAIL] Test 1 Failed: {e}")
        sys.exit(1)

    # 2. Test Supervisor state workflow sequence
    print("\n[Test 2] Testing Supervisor sequential execution workflow...")
    try:
        supervisor = Supervisor()
        topic = "Future of Quantum Computing"
        result = supervisor.execute_workflow(topic)
        
        # Check topic
        print(f"  - Topic text: {result['topic']} (Expected: {topic})")
        if result['topic'] != topic:
            raise AssertionError(f"Expected topic {topic}, got {result['topic']}")
            
        # Check logs length
        logs = result['logs']
        print(f"  - Log steps compiled: {len(logs)} (Expected: 8)")
        if len(logs) != 8:
            raise AssertionError(f"Expected 8 workflow logs, found {len(logs)}")
            
        # Check that active log flows are correct
        senders = [l['from'] for l in logs]
        recipients = [l['to'] for l in logs]
        expected_senders = ["Supervisor", "Researcher Agent", "Supervisor", "Planner Agent", "Supervisor", "Writer Agent", "Supervisor", "Editor Agent"]
        print(f"  - Log senders path check: {senders}")
        if senders != expected_senders:
            raise AssertionError(f"Unexpected agent routing sequence: {senders}")
            
        print("[OK] Supervisor coordinates all 4 specialized agent transitions correctly.")
    except Exception as e:
        print(f"[FAIL] Test 2 Failed: {e}")
        sys.exit(1)

    # 3. Test Report compiles & Bibliography extraction
    print("\n[Test 3] Testing finalized report structure and references extraction...")
    try:
        report = result['report']
        print("  - Generated markdown preview:")
        print("\n".join(report.split("\n")[:8]))
        
        # Verify markdown headings
        if "# Research Study: Strategic Analysis of" not in report:
            raise AssertionError("Missing Title header structure.")
        if "## Executive Summary" not in report:
            raise AssertionError("Missing Executive Summary header.")
        if "## Technical Report" not in report:
            raise AssertionError("Missing Technical Report header.")
        if "## References & Bibliography" not in report:
            raise AssertionError("Missing References & Bibliography header.")
            
        print("[OK] Finalized report is structured correctly with all markdown partitions.")
    except Exception as e:
        print(f"[FAIL] Test 3 Failed: {e}")
        sys.exit(1)

    # 4. Test Token Statistics
    print("\n[Test 4] Testing token statistics auditing...")
    try:
        stats = result['stats']
        print(f"  - Researcher tokens: {stats['researcher_tokens']}")
        print(f"  - Planner tokens: {stats['planner_tokens']}")
        print(f"  - Writer tokens: {stats['writer_tokens']}")
        print(f"  - Editor tokens: {stats['editor_tokens']}")
        print(f"  - Total token consumption: {stats['total_tokens_consumed']}")
        
        if stats['total_tokens_consumed'] <= 0:
            raise AssertionError("Total token count failed to accumulate.")
        print("[OK] Token accounting audits successfully completed.")
    except Exception as e:
        print(f"[FAIL] Test 4 Failed: {e}")
        sys.exit(1)

    print("\n=========================================")
    print(" ALL TESTS PASSED SUCCESSFULLY! ")
    print("=========================================")
    sys.exit(0)

if __name__ == "__main__":
    run_tests()
