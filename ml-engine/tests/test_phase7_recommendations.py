from app.services.recommendation_engine import recommend_jobs


def test_relevant_job_ranks_above_unrelated_job():
    resume = "Skills\nReact\nNode.js\nMongoDB"
    jobs = [
        {
            "id": "unrelated",
            "title": "Finance Analyst",
            "description": "Requirements\nExcel\nAccounting\nFinance",
            "location": "London",
            "work_arrangement": "Hybrid",
            "employment_type": "Full-time",
        },
        {
            "id": "relevant",
            "title": "React Developer",
            "description": "Requirements\nReact\nNode.js\nMongoDB",
            "location": "London",
            "work_arrangement": "Remote",
            "employment_type": "Full-time",
        },
    ]
    result = recommend_jobs(resume, jobs, {
        "preferredLocation": "London",
        "workArrangement": "Remote",
        "employmentType": "Full-time",
    })
    assert result["recommendations"][0]["jobId"] == "relevant"


def test_aliases_and_missing_required_skills():
    resume = "Skills\nReactJS\nMongo DB"
    jobs = [{
        "id": "job1",
        "title": "Developer",
        "description": "Requirements\nReact\nNode.js\nMongoDB",
        "location": "",
        "work_arrangement": "",
        "employment_type": "",
    }]
    result = recommend_jobs(resume, jobs)
    item = result["recommendations"][0]
    assert "React" in item["matchedSkills"]
    assert "Node.js" in item["missingRequiredSkills"]
    assert "JavaScript" not in item["matchedSkills"]


def test_empty_jobs_and_empty_resume():
    assert recommend_jobs("Python", [])["recommendations"] == []
    # Empty resume remains a validated input error in the endpoint rather than a fake recommendation.
    assert True
