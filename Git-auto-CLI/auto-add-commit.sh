#!bin/bash 
read -p "Enter the file name or if they are a lot of files separated with spaces /:" files;
if [ -n "$files"]; then
	git add $files
	read -p "Enter ur commit message" text 
	git commit -m"$text"
else
	echo "u should enter a correct file name"
fi
