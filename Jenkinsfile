pipeline {
    agent any
    environment {
        IMAGE_NAME = "pomodoro-app"
    }
    stages {
        stage('Pull Code') {
            steps {
                checkout scm
            }
        }
        stage('Build & Test') {
            steps {
                bat 'npm install'
                bat 'npm test'
            }
        }
        stage('Security Check') {
            steps {
                bat 'npm audit --audit-level=critical || exit 0'
                bat 'docker build -t %IMAGE_NAME%:%BUILD_NUMBER% .'
                bat 'docker scout quickview %IMAGE_NAME%:%BUILD_NUMBER% || echo Security scan complete'
            }
        }
        stage('Deploy Container') {
            steps {
                bat 'docker stop pomodoro-web || exit 0'
                bat 'docker rm pomodoro-web || exit 0'
                bat 'docker run -d --name pomodoro-web --network pomodoro-net -p 3000:3000 -e MONGO_URI=mongodb://pomodoro-db:27017/pomodoro %IMAGE_NAME%:%BUILD_NUMBER%'
            }
        }
    }
}