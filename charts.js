const baseOptions = { plugins:{legend:{display:false}}, scales:{x:{display:false}, y:{display:false}} };
new Chart(document.getElementById('salesChart'), {type:'bar', data:{labels:['Mon','Tue','Wed','Thu','Fri'], datasets:[{data:[20,30,25,35,40]}]}, options:baseOptions});
new Chart(document.getElementById('commissionChart'), {type:'line', data:{labels:['Mon','Tue','Wed','Thu','Fri'], datasets:[{data:[5,8,6,10,12], tension:.4}]}, options:baseOptions});
new Chart(document.getElementById('withdrawalChart'), {type:'bar', data:{labels:['W1','W2','W3'], datasets:[{data:[3,5,7]}]}, options:baseOptions});
new Chart(document.getElementById('walletChart'), {type:'line', data:{labels:['Start','Now'], datasets:[{data:[10,20], tension:.4}]}, options:baseOptions});