#!bin/bash
git checkout main
git pull origin main
for branch in features tests hotfix.do 
	echo "updating $branch from main....."
	git checkout $branch 
	git merge main 
done
echo"ALL BRANCHES UP TO DATE "
