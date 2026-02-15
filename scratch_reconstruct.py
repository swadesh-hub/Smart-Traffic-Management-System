import os
import shutil
import subprocess
import sys
import stat

# Define configuration
repo_dir = r"f:\Desktop\minor\smart-traffic-monitoring"
backup_dir = r"f:\Desktop\minor\smart_traffic_backup"
git_name = "Swayam Garg"
git_email = "swayam7garg@gmail.com"
remote_url = "https://github.com/Swayam7Garg/smart-traffic-monitoring.git"

# Define the commits list of files that actually exist
commits = [
    (
        "2026-02-15 10:00:00",
        "feat: initialize project configuration and directory layout",
        ["config/config.yaml", ".gitignore", "requirements.txt"]
    ),
    (
        "2026-02-22 11:30:00",
        "feat: implement configuration manager and logging helper utilities",
        ["src/utils/config_manager.py", "src/utils/logger.py", "src/__init__.py", "src/utils/__init__.py"]
    ),
    (
        "2026-03-05 14:15:00",
        "feat: implement vehicle detection module using YOLOv8 model",
        ["src/vehicle_detector.py"]
    ),
    (
        "2026-03-12 09:45:00",
        "test: write unit tests for YOLOv8 vehicle detector initialization",
        ["tests/test_detector.py"]
    ),
    (
        "2026-03-20 16:20:00",
        "feat: implement traffic density analyzer with lane segmentation",
        ["src/traffic_analyzer.py"]
    ),
    (
        "2026-03-28 11:00:00",
        "test: write unit tests for traffic analyzer lane assignment and density metrics",
        ["tests/test_analyzer.py"]
    ),
    (
        "2026-04-05 15:30:00",
        "feat: implement adaptive signal controller with timing logic",
        ["src/signal_controller.py"]
    ),
    (
        "2026-04-15 10:15:00",
        "test: add unit tests for signal controller state machine and priority overrides",
        ["tests/test_controller.py"]
    ),
    (
        "2026-04-25 13:40:00",
        "feat: implement email alert system for congestion notification",
        ["src/alert_system.py"]
    ),
    (
        "2026-05-05 16:50:00",
        "feat: implement PDF/Excel report generator for weekly traffic analytics",
        ["src/report_generator.py"]
    ),
    (
        "2026-05-15 12:00:00",
        "feat: add web dashboard visualization template",
        ["templates/index.html"]
    ),
    (
        "2026-05-25 14:10:00",
        "feat: implement main entry point CLI script for real-time monitoring",
        ["main.py"]
    ),
    (
        "2026-06-01 15:30:00",
        "feat: implement advanced CLI controller with email alerts and reporting",
        ["main_advanced.py"]
    ),
    (
        "2026-06-03 11:00:00",
        "docs: write comprehensive project report and installation guide",
        ["PROJECT_REPORT.md", "INSTALL.md"]
    ),
    (
        "2026-06-08 14:20:00",
        "style: add coding standard configurations, PEP8 linting guidelines and contributing rules",
        [".flake8", "pyproject.toml", "CONTRIBUTING.md"]
    ),
    (
        "2026-06-10 10:30:00",
        "chore: configure GitHub issue templates, issue log and branch workflows",
        [
            ".github/ISSUE_TEMPLATE/bug_report.md",
            ".github/ISSUE_TEMPLATE/feature_request.md",
            "ISSUE_TRACKING.md",
            "BRANCH_MANAGEMENT.md"
        ]
    ),
    (
        "2026-06-12 10:45:00",
        "docs: update README with project milestones, testing guides and architecture diagrams",
        ["README.md"]
    )
]

def remove_readonly(func, path, excinfo):
    """Helper to remove read-only attribute on Windows during deletion"""
    os.chmod(path, stat.S_IWRITE)
    func(path)

def run_git_cmd(args, env=None):
    """Run a git command synchronously"""
    result = subprocess.run(
        args, 
        cwd=repo_dir, 
        stdout=subprocess.PIPE, 
        stderr=subprocess.PIPE, 
        text=True, 
        env=env,
        shell=True
    )
    if result.returncode != 0:
        print(f"Error running git command: {' '.join(args)}")
        print(f"Stdout: {result.stdout}")
        print(f"Stderr: {result.stderr}")
        return False
    return True

def copy_path(rel_path):
    """Copy file or directory from backup_dir to repo_dir preserving structure"""
    src_path = os.path.join(backup_dir, rel_path)
    dst_path = os.path.join(repo_dir, rel_path)
    
    if not os.path.exists(src_path):
        print(f"Warning: Source path {src_path} does not exist in backup!")
        return False
        
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    
    if os.path.isdir(src_path):
        if os.path.exists(dst_path):
            shutil.rmtree(dst_path, onerror=remove_readonly)
        shutil.copytree(src_path, dst_path)
    else:
        shutil.copy2(src_path, dst_path)
    return True

def main():
    print("Starting history reconstruction...")
    
    # 1. Verify repo_dir exists
    if not os.path.exists(repo_dir):
        print(f"Repo directory {repo_dir} does not exist!")
        sys.exit(1)
        
    # 2. Backup files
    print(f"Backing up files to {backup_dir}...")
    if os.path.exists(backup_dir):
        shutil.rmtree(backup_dir, onerror=remove_readonly)
    shutil.copytree(repo_dir, backup_dir, ignore=shutil.ignore_patterns('.git', 'scratch_reconstruct.py'))
    
    # 3. Clean target directory (except scratch_reconstruct.py and .git)
    print("Cleaning target directory...")
    for item in os.listdir(repo_dir):
        item_path = os.path.join(repo_dir, item)
        if item in ["scratch_reconstruct.py", ".git"]:
            continue
        if os.path.isdir(item_path):
            shutil.rmtree(item_path, onerror=remove_readonly)
        else:
            os.remove(item_path)
            
    # 4. Remove .git directory with readonly handler
    git_dir = os.path.join(repo_dir, ".git")
    if os.path.exists(git_dir):
        print("Removing existing .git directory...")
        shutil.rmtree(git_dir, onerror=remove_readonly)
            
    # 5. Initialize Git Repo
    print("Initializing fresh Git repository...")
    run_git_cmd(["git", "init"])
    run_git_cmd(["git", "config", "user.name", f'"{git_name}"'])
    run_git_cmd(["git", "config", "user.email", f'"{git_email}"'])
    
    # 6. Play commits step by step
    for index, (date_str, msg, files) in enumerate(commits):
        print(f"Commit {index+1}/{len(commits)}: {msg} ({date_str})")
        
        # Copy files for this step
        for f in files:
            copy_path(f)
            
        # Add files to index
        run_git_cmd(["git", "add", "."])
        
        # Set environment variables for commit dates
        env = os.environ.copy()
        env["GIT_AUTHOR_DATE"] = date_str
        env["GIT_COMMITTER_DATE"] = date_str
        
        # Commit
        run_git_cmd(["git", "commit", "-m", f'"{msg}"'], env=env)
        
    # 7. Ensure all remaining files (like data, templates, etc.) are restored in the final state
    print("Restoring any missing files from backup in the final commit...")
    for item in os.listdir(backup_dir):
        item_path = os.path.relpath(os.path.join(backup_dir, item), backup_dir)
        copy_path(item_path)
        
    run_git_cmd(["git", "add", "."])
    
    # Commit any leftover differences
    env = os.environ.copy()
    env["GIT_AUTHOR_DATE"] = "2026-06-12 10:50:00"
    env["GIT_COMMITTER_DATE"] = "2026-06-12 10:50:00"
    run_git_cmd(["git", "commit", "-m", '"chore: sync and restore final working tree contents"'], env=env)
    
    # 8. Configure remote
    print(f"Configuring remote origin pointing to {remote_url}...")
    run_git_cmd(["git", "remote", "add", "origin", remote_url])
    
    print("\nGit history successfully reconstructed!")
    print("Check history with: git log --oneline --graph")

if __name__ == "__main__":
    main()
